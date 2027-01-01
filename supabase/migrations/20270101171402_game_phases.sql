-- 게임 시작과 단계 넘기기
--
-- 누가 무엇을 할 수 있나
-- - rooms.phase, rooms.phase_ends_at: 그 방 참가자만 읽는다. 클라이언트는 직접 고치지 못하고
--   start_game, advance_phase 함수로만 바뀐다.
-- - start_game: 방장만 부른다. 모두 인물을 고른 뒤에만 시작된다.
-- - advance_phase: 방장은 언제든 다음 단계로 넘긴다. 다른 참가자는 그 단계가 끝났을 때만
--   (제한 시간이 지났거나, 토론이 끝났을 때) 넘길 수 있다.
-- - 범인 지목은 지목 단계에서만 받고, 모두 지목하면 서버가 진상 공개로 넘긴다.
-- - 진상은 진상 공개 단계에서만, 인물 소개서는 게임이 시작된 방에서만 읽는다.
-- - scenario_phase_rules: 아무도 직접 읽거나 쓰지 못한다.

alter table public.rooms
  add column phase text not null default 'lobby' check (
    phase in (
      'lobby', 'story', 'briefing', 'investigation-1', 'discussion-1',
      'investigation-2', 'discussion-2', 'vote', 'result'
    )
  ),
  -- 제한 시간이 있는 단계가 끝나는 시각. 없는 단계는 비운다.
  add column phase_ends_at timestamptz;

-- 이야기별 단계 시간. 행이 없으면 아래 기본값과 같다.
-- 조사 시간은 scenario_rules, 토론 시간은 scenario_discussion_rules에 있다.
create table public.scenario_phase_rules (
  scenario_id text primary key references public.scenarios (id) on delete cascade,
  -- 인물 소개서를 읽는 시간(초)
  briefing_seconds int not null default 300 check (briefing_seconds between 10 and 3600),
  -- 범인을 지목하는 시간(초)
  vote_seconds int not null default 180 check (vote_seconds between 10 and 3600)
);

alter table public.scenario_phase_rules enable row level security;

revoke all on public.scenario_phase_rules from anon, authenticated;

-- 단계가 바뀌면 그 방 채널에 알린다. 바뀌었다는 사실만 보내고, 내용은 각자 다시 읽는다.
create function public.notify_room_changed()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform realtime.send('{}'::jsonb, 'room_changed', 'room:' || new.id::text, true);
  return null;
end;
$$;

revoke execute on function public.notify_room_changed() from public, anon, authenticated;

create trigger rooms_notify_phase
  after update of phase, status on public.rooms
  for each row
  when (old.phase is distinct from new.phase or old.status is distinct from new.status)
  execute function public.notify_room_changed();

-- 방을 그 단계로 옮긴다. 조사와 토론은 각자의 시작 함수를 부른다. 다른 함수만 부른다.
create function public.enter_phase(p_room_id uuid, p_phase text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_scenario_id text;
  v_rules public.scenario_phase_rules;
  v_ends_at timestamptz;
begin
  select scenario_id into v_scenario_id from public.rooms where id = p_room_id for update;
  if not found then
    raise exception 'room_not_found';
  end if;

  select * into v_rules from public.scenario_phase_rules where scenario_id = v_scenario_id;

  if p_phase = 'briefing' then
    v_ends_at := clock_timestamp() + make_interval(secs => coalesce(v_rules.briefing_seconds, 300));
  elsif p_phase = 'vote' then
    v_ends_at := clock_timestamp() + make_interval(secs => coalesce(v_rules.vote_seconds, 180));
  elsif p_phase in ('investigation-1', 'investigation-2') then
    perform public.start_investigation(p_room_id, right(p_phase, 1)::int);
    select ends_at into v_ends_at from public.investigations where room_id = p_room_id;
  elsif p_phase in ('discussion-1', 'discussion-2') then
    -- 토론은 발언 차례와 투표로 끝나므로 끝나는 시각을 미리 알 수 없다.
    perform public.start_discussion(p_room_id, right(p_phase, 1)::int);
  end if;

  update public.rooms
    set phase = p_phase,
      phase_ends_at = v_ends_at,
      status = case p_phase when 'lobby' then 'waiting' when 'result' then 'finished' else 'playing' end
    where id = p_room_id;
end;
$$;

revoke execute on function public.enter_phase(uuid, text) from public, anon, authenticated;

-- 게임을 시작한다. 방장만 부를 수 있고, 모두 인물을 골라야 한다.
-- 참가하지 않은 방은 없는 방과 똑같이 답한다.
create function public.start_game(p_code text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_room public.rooms;
begin
  if v_user_id is null then
    raise exception 'not_signed_in';
  end if;

  select * into v_room from public.rooms where code = upper(btrim(p_code)) for update;
  if not found then
    raise exception 'room_not_found';
  end if;
  if not exists (select 1 from public.room_players where room_id = v_room.id and user_id = v_user_id) then
    raise exception 'room_not_found';
  end if;

  if v_room.host_id <> v_user_id then
    raise exception 'not_host';
  end if;
  if v_room.status <> 'waiting' then
    raise exception 'room_started';
  end if;

  if (select count(*) from public.room_players where room_id = v_room.id) < 2 then
    raise exception 'not_enough_players';
  end if;
  if exists (select 1 from public.room_players where room_id = v_room.id and character_id is null) then
    raise exception 'characters_not_selected';
  end if;

  -- 조사할 장소와 진상이 없는 이야기는 끝까지 진행할 수 없다.
  if not exists (
    select 1 from public.scenario_places where scenario_id = v_room.scenario_id and is_hall
  ) or not exists (
    select 1 from public.scenario_solutions where scenario_id = v_room.scenario_id
  ) then
    raise exception 'scenario_not_ready';
  end if;

  perform public.enter_phase(v_room.id, 'story');
end;
$$;

revoke execute on function public.start_game(text) from public, anon;
grant execute on function public.start_game(text) to authenticated;

-- 다음 단계로 넘긴다. p_from은 부르는 사람이 보고 있던 단계다.
-- 이미 다른 단계로 넘어갔으면 아무것도 바꾸지 않는다. 지금 단계를 돌려준다.
create function public.advance_phase(p_code text, p_from text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_room public.rooms;
  v_discussion public.discussions;
  v_order constant text[] := array[
    'story', 'briefing', 'investigation-1', 'discussion-1',
    'investigation-2', 'discussion-2', 'vote', 'result'
  ];
  v_index int;
  v_allowed boolean;
begin
  if v_user_id is null then
    raise exception 'not_signed_in';
  end if;

  select * into v_room from public.rooms where code = upper(btrim(p_code)) for update;
  if not found then
    raise exception 'room_not_found';
  end if;
  if not exists (select 1 from public.room_players where room_id = v_room.id and user_id = v_user_id) then
    raise exception 'room_not_found';
  end if;

  -- 여러 사람이 동시에 불러도 한 번만 넘어간다.
  if v_room.phase is distinct from p_from then
    return v_room.phase;
  end if;

  v_index := array_position(v_order, v_room.phase);
  if v_index is null or v_index = cardinality(v_order) then
    raise exception 'no_next_phase';
  end if;

  v_allowed := v_room.host_id = v_user_id
    or (v_room.phase_ends_at is not null and v_room.phase_ends_at <= clock_timestamp());
  if not v_allowed and v_room.phase in ('discussion-1', 'discussion-2') then
    select * into v_discussion from public.discussions where room_id = v_room.id;
    v_allowed := found and (public.discussion_stage(v_discussion)).stage = 'ended';
  end if;
  if not v_allowed then
    raise exception 'phase_not_finished';
  end if;

  perform public.enter_phase(v_room.id, v_order[v_index + 1]);
  return v_order[v_index + 1];
end;
$$;

revoke execute on function public.advance_phase(text, text) from public, anon;
grant execute on function public.advance_phase(text, text) to authenticated;

-- 단계 검사 -------------------------------------------------------------------

-- 범인 지목은 지목 단계에서만 받는다. 모두 지목하면 진상 공개로 넘긴다.
create or replace function public.submit_vote(p_code text, p_character_id text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_room public.rooms;
begin
  if v_user_id is null then
    raise exception 'not_signed_in';
  end if;

  -- 마지막 두 사람이 동시에 내도 한 명은 모두 낸 것을 보게 방을 잠근다.
  select * into v_room from public.rooms where code = upper(btrim(p_code)) for update;
  if not found then
    raise exception 'room_not_found';
  end if;
  if not exists (select 1 from public.room_players where room_id = v_room.id and user_id = v_user_id) then
    raise exception 'room_not_found';
  end if;

  if v_room.status = 'finished' then
    raise exception 'room_finished';
  end if;
  if v_room.phase <> 'vote' then
    raise exception 'not_vote_phase';
  end if;

  if not exists (
    select 1 from public.scenario_characters
    where scenario_id = v_room.scenario_id and id = p_character_id and is_playable
  ) then
    raise exception 'character_not_found';
  end if;

  -- 동시에 두 번 눌러도 기본 키 때문에 한 번만 들어간다.
  insert into public.votes (room_id, voter_id, character_id)
  values (v_room.id, v_user_id, p_character_id)
  on conflict (room_id, voter_id) do nothing;
  if not found then
    raise exception 'already_voted';
  end if;

  update public.room_players set voted_at = now()
  where room_id = v_room.id and user_id = v_user_id;

  if not exists (select 1 from public.room_players where room_id = v_room.id and voted_at is null) then
    perform public.enter_phase(v_room.id, 'result');
  end if;
end;
$$;

-- 진상은 진상 공개 단계에서만 준다. 시간이 끝나 넘어간 방은 낸 표만 센다.
create or replace function public.get_room_result(p_code text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_room public.rooms;
  v_solution public.scenario_solutions;
  v_votes jsonb;
begin
  if v_user_id is null then
    raise exception 'not_signed_in';
  end if;

  select * into v_room from public.rooms where code = upper(btrim(p_code));
  if not found then
    raise exception 'room_not_found';
  end if;
  if not exists (select 1 from public.room_players where room_id = v_room.id and user_id = v_user_id) then
    raise exception 'room_not_found';
  end if;

  if v_room.phase <> 'result' then
    raise exception 'result_not_ready';
  end if;

  select * into v_solution from public.scenario_solutions where scenario_id = v_room.scenario_id;
  if not found then
    raise exception 'solution_not_found';
  end if;

  select coalesce(jsonb_object_agg(t.character_id, t.votes), '{}'::jsonb) into v_votes
  from (
    select character_id, count(*)::int as votes
    from public.votes
    where room_id = v_room.id
    group by character_id
  ) t;

  return jsonb_build_object(
    'culprit_character_id', v_solution.culprit_character_id,
    'truth', to_jsonb(v_solution.truth),
    'votes', v_votes
  );
end;
$$;

-- 인물 소개서는 게임이 시작된 방에서 맡은 인물의 것만 읽는다.
-- 대기실에서 인물을 바꿔 가며 남의 소개서를 읽을 수 없다.
create or replace function public.plays_character(p_scenario_id text, p_character_id text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.room_players rp
    join public.rooms r on r.id = rp.room_id
    where rp.user_id = auth.uid()
      and rp.character_id = p_character_id
      and r.scenario_id = p_scenario_id
      and r.status <> 'waiting'
  );
$$;
