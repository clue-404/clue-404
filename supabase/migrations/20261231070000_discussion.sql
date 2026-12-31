-- 토론 (#18)
--
-- 정해진 순서대로 한 사람씩 같은 시간 동안 발언하고, 모두 끝나면 한 바퀴 더 할지 투표한다.
-- 지금 누구 차례인지는 시작 시각으로 계산하므로, 시간이 지나면 저절로 다음 사람으로 넘어간다.
--
-- 누가 무엇을 할 수 있나
-- - discussions, discussion_votes, scenario_discussion_rules: 클라이언트가 직접 읽거나 쓰지 못한다.
-- - start_discussion: 클라이언트가 부르지 못한다. 게임 단계를 넘기는 DB 함수가 부른다.
-- - discussion_presence, discussion_skip_votes: 클라이언트가 직접 읽거나 쓰지 못한다.
-- - get_discussion: 그 방 참가자만 읽는다. 투표는 찬반 수와 내 표만 보인다.
-- - dashboard_items, dashboard_links: 본인 것만 직접 읽고 고친다.
-- - get_dashboard: 남의 대시보드는 토론 중에만, 모두에게 보이기로 한 것만 준다.
--   내용을 가진 카드는 지금 그 사람의 것일 때만 보인다.
--
-- 카드 표(room_clues, scenario_clues)는 조사(#17) 마이그레이션이 만든다.

-- 표 ------------------------------------------------------------------------

-- 이야기별 토론 규칙. 행이 없으면 아래 기본값과 같다.
create table public.scenario_discussion_rules (
  scenario_id text primary key references public.scenarios (id) on delete cascade,
  -- 한 사람이 발언하는 시간(초)
  turn_seconds int not null default 300 check (turn_seconds between 10 and 1800),
  -- 추가 토론 투표 시간(초)
  vote_seconds int not null default 30 check (vote_seconds between 5 and 600)
);

create table public.discussions (
  room_id uuid primary key references public.rooms (id) on delete cascade,
  round int not null check (round in (1, 2)),
  -- 몇 바퀴째인지. 추가 토론이 통과될 때마다 1씩 는다.
  lap int not null default 1,
  speaker_ids uuid[] not null check (cardinality(speaker_ids) > 0),
  lap_started_at timestamptz not null,
  turn_seconds int not null,
  vote_seconds int not null
);

-- 이번 바퀴가 끝난 뒤의 추가 토론 투표
create table public.discussion_votes (
  room_id uuid not null references public.discussions (room_id) on delete cascade,
  user_id uuid not null,
  agree boolean not null,
  primary key (room_id, user_id),
  foreign key (room_id, user_id)
    references public.room_players (room_id, user_id) on delete cascade
);

-- 토론 화면을 연 사람이 마지막으로 신호를 보낸 시각
create table public.discussion_presence (
  room_id uuid not null references public.discussions (room_id) on delete cascade,
  user_id uuid not null,
  seen_at timestamptz not null default clock_timestamp(),
  primary key (room_id, user_id),
  foreign key (room_id, user_id)
    references public.room_players (room_id, user_id) on delete cascade
);

-- 접속이 끊긴 발언자의 차례를 건너뛰자는 표. 찬성만 있다.
create table public.discussion_skip_votes (
  room_id uuid not null references public.discussions (room_id) on delete cascade,
  user_id uuid not null,
  lap int not null,
  speaker_id uuid not null,
  primary key (room_id, user_id),
  foreign key (room_id, user_id)
    references public.room_players (room_id, user_id) on delete cascade
);

-- 대시보드에 올린 카드와 메모. 위치는 대시보드 전체를 100 x 100으로 본다.
create table public.dashboard_items (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null,
  user_id uuid not null default auth.uid(),
  clue_id text,
  note text check (char_length(note) between 1 and 200),
  x numeric not null check (x between 0 and 100),
  y numeric not null check (y between 0 and 100),
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  foreign key (room_id, user_id)
    references public.room_players (room_id, user_id) on delete cascade,
  unique (room_id, user_id, clue_id),
  unique (id, room_id, user_id),
  check ((clue_id is null) <> (note is null))
);

create table public.dashboard_links (
  room_id uuid not null,
  user_id uuid not null default auth.uid(),
  from_id uuid not null,
  to_id uuid not null,
  primary key (from_id, to_id),
  -- 양쪽 모두 같은 사람의 대시보드에 있어야 한다.
  foreign key (from_id, room_id, user_id)
    references public.dashboard_items (id, room_id, user_id) on delete cascade,
  foreign key (to_id, room_id, user_id)
    references public.dashboard_items (id, room_id, user_id) on delete cascade,
  check (from_id < to_id)
);

create index dashboard_links_to_idx on public.dashboard_links (to_id);

alter table public.scenario_discussion_rules enable row level security;
alter table public.discussions enable row level security;
alter table public.discussion_votes enable row level security;
alter table public.discussion_presence enable row level security;
alter table public.discussion_skip_votes enable row level security;
alter table public.dashboard_items enable row level security;
alter table public.dashboard_links enable row level security;

revoke all on public.scenario_discussion_rules, public.discussions, public.discussion_votes,
  public.discussion_presence, public.discussion_skip_votes,
  public.dashboard_items, public.dashboard_links
  from anon, authenticated;

grant select, delete on public.dashboard_items to authenticated;
grant insert (id, room_id, clue_id, note, x, y, is_public) on public.dashboard_items
  to authenticated;
grant update (note, x, y, is_public) on public.dashboard_items to authenticated;
grant select, delete on public.dashboard_links to authenticated;
grant insert (room_id, from_id, to_id) on public.dashboard_links to authenticated;

create policy "본인 것만" on public.dashboard_items for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy "본인 것만" on public.dashboard_links for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- 안에서만 쓰는 함수 ----------------------------------------------------------

-- 바뀌었다는 사실만 알린다. 무엇이 바뀌었는지는 각자 get_discussion으로 다시 읽는다.
create function public.notify_discussion_changed(p_room_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  select realtime.send('{}'::jsonb, 'discussion_changed', 'room:' || p_room_id::text, true);
$$;

-- 요청한 사람이 참가한 방의 id
create function public.my_room_id(p_code text)
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_room_id uuid;
begin
  if auth.uid() is null then
    raise exception 'not_signed_in';
  end if;
  select id into v_room_id from public.rooms where code = upper(btrim(p_code));
  if not found or not public.is_room_member(v_room_id) then
    raise exception 'room_not_found';
  end if;
  return v_room_id;
end;
$$;

-- 지금 단계. speaking이면 turn은 발언자의 순서(1부터)다.
-- 투표는 3분의 2를 채울 수 없게 되는 순간 끝난다.
create function public.discussion_stage(
  p_discussion public.discussions,
  out stage text,
  out turn int,
  out ends_at timestamptz,
  out agree_count int,
  out disagree_count int,
  out needed_count int
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := clock_timestamp();
  v_turn interval := make_interval(secs => p_discussion.turn_seconds);
  v_players int;
  v_vote_starts timestamptz;
begin
  select count(*) into v_players from public.room_players where room_id = p_discussion.room_id;
  select count(*) filter (where agree), count(*) filter (where not agree)
    into agree_count, disagree_count
    from public.discussion_votes where room_id = p_discussion.room_id;
  needed_count := ceil(v_players * 2 / 3.0);

  v_vote_starts := p_discussion.lap_started_at
    + v_turn * cardinality(p_discussion.speaker_ids);

  if v_now < v_vote_starts then
    stage := 'speaking';
    turn := floor(
      extract(epoch from v_now - p_discussion.lap_started_at) / p_discussion.turn_seconds
    ) + 1;
    ends_at := p_discussion.lap_started_at + v_turn * turn;
  elsif v_now < v_vote_starts + make_interval(secs => p_discussion.vote_seconds)
    and v_players - disagree_count >= needed_count then
    stage := 'voting';
    ends_at := v_vote_starts + make_interval(secs => p_discussion.vote_seconds);
  else
    stage := 'ended';
  end if;
end;
$$;

-- 이 시간 동안 신호가 없으면 접속이 끊긴 것으로 본다. 방을 나간 사람도 그렇다.
create function public.is_away_from_discussion(p_room_id uuid, p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not exists (
    select 1 from public.discussion_presence
    where room_id = p_room_id and user_id = p_user_id
      and seen_at > clock_timestamp() - interval '30 seconds'
  );
$$;

-- 이번 바퀴에서 이 발언자를 건너뛰자는 표와 필요한 표
create function public.skip_vote_count(
  p_discussion public.discussions,
  p_speaker_id uuid,
  out agree_count int,
  out needed_count int
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    (select count(*) from public.discussion_skip_votes
      where room_id = p_discussion.room_id and lap = p_discussion.lap
        and speaker_id = p_speaker_id),
    (select ceil(count(*) * 2 / 3.0) from public.room_players
      where room_id = p_discussion.room_id and user_id <> p_speaker_id);
$$;

-- 지금 차례를 바로 끝낸다. 남은 시간만큼 시작 시각을 당겨서, 뒤에 발언할 사람들의 시간은 줄지 않는다.
create function public.finish_turn(p_room_id uuid, p_turn_ends_at timestamptz)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.discussions
    set lap_started_at = lap_started_at - (p_turn_ends_at - clock_timestamp())
    where room_id = p_room_id;
$$;

-- 토론 진행 ------------------------------------------------------------------

-- 들어온 순서대로 발언한다. 2차 토론은 순서를 뒤집어, 늘 같은 사람이 먼저 말하지 않게 한다.
create function public.start_discussion(p_room_id uuid, p_round int)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_rules record;
  v_speaker_ids uuid[];
begin
  perform 1 from public.rooms where id = p_room_id for update;
  if not found then
    raise exception 'room_not_found';
  end if;

  select coalesce(r.turn_seconds, 300) as turn_seconds, coalesce(r.vote_seconds, 30) as vote_seconds
    into v_rules
    from public.rooms
    left join public.scenario_discussion_rules r on r.scenario_id = rooms.scenario_id
    where rooms.id = p_room_id;

  select case when p_round = 1
      then array_agg(user_id order by joined_at, user_id)
      else array_agg(user_id order by joined_at desc, user_id desc)
    end
    into v_speaker_ids
    from public.room_players where room_id = p_room_id;

  delete from public.discussions where room_id = p_room_id;
  insert into public.discussions
    (room_id, round, speaker_ids, lap_started_at, turn_seconds, vote_seconds)
  values
    (p_room_id, p_round, v_speaker_ids, clock_timestamp(),
     v_rules.turn_seconds, v_rules.vote_seconds);
  -- 화면이 열릴 때까지는 모두 접속한 것으로 본다.
  insert into public.discussion_presence (room_id, user_id)
  select p_room_id, unnest(v_speaker_ids);

  perform public.notify_discussion_changed(p_room_id);
end;
$$;

-- 발언자가 자기 차례를 일찍 끝낸다.
create function public.end_my_turn(p_code text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_room_id uuid := public.my_room_id(p_code);
  v_discussion public.discussions;
  v_stage record;
begin
  select * into v_discussion from public.discussions where room_id = v_room_id for update;
  if not found then
    raise exception 'not_your_turn';
  end if;
  v_stage := public.discussion_stage(v_discussion);
  if v_stage.stage <> 'speaking'
    or v_discussion.speaker_ids[v_stage.turn] is distinct from auth.uid() then
    raise exception 'not_your_turn';
  end if;

  perform public.finish_turn(v_room_id, v_stage.ends_at);
  perform public.notify_discussion_changed(v_room_id);
end;
$$;

-- 토론 화면을 열어 둔 동안 계속 부른다. 끊겼던 사람이 돌아오면 건너뛰자는 표는 없던 일이 된다.
create function public.stay_in_discussion(p_code text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_room_id uuid := public.my_room_id(p_code);
  v_was_away boolean := public.is_away_from_discussion(v_room_id, auth.uid());
begin
  if not exists (select 1 from public.discussions where room_id = v_room_id) then
    return;
  end if;
  insert into public.discussion_presence (room_id, user_id) values (v_room_id, auth.uid())
  on conflict (room_id, user_id) do update set seen_at = excluded.seen_at;

  if v_was_away then
    delete from public.discussion_skip_votes
      where room_id = v_room_id and speaker_id = auth.uid();
    perform public.notify_discussion_changed(v_room_id);
  end if;
end;
$$;

-- 접속이 끊긴 발언자의 차례를 건너뛰는 데 찬성하거나, 찬성을 거둔다.
-- 발언자를 뺀 나머지의 3분의 2가 찬성하면 바로 다음 차례로 넘어간다.
-- 누른 사이에 차례가 바뀌면 다른 사람에게 표가 가지 않도록 누구의 차례인지 같이 받는다.
create function public.vote_skip_speaker(p_code text, p_speaker_id uuid, p_agree boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_room_id uuid := public.my_room_id(p_code);
  v_discussion public.discussions;
  v_stage record;
  v_skip record;
begin
  if p_agree is null then
    raise exception 'invalid_vote';
  end if;
  select * into v_discussion from public.discussions where room_id = v_room_id for update;
  if not found then
    raise exception 'speaker_not_away';
  end if;
  v_stage := public.discussion_stage(v_discussion);
  if v_stage.stage <> 'speaking'
    or v_discussion.speaker_ids[v_stage.turn] is distinct from p_speaker_id
    or p_speaker_id = auth.uid()
    or not public.is_away_from_discussion(v_room_id, p_speaker_id) then
    raise exception 'speaker_not_away';
  end if;

  if p_agree then
    insert into public.discussion_skip_votes (room_id, user_id, lap, speaker_id)
    values (v_room_id, auth.uid(), v_discussion.lap, p_speaker_id)
    on conflict (room_id, user_id)
      do update set lap = excluded.lap, speaker_id = excluded.speaker_id;
  else
    delete from public.discussion_skip_votes where room_id = v_room_id and user_id = auth.uid();
  end if;

  v_skip := public.skip_vote_count(v_discussion, p_speaker_id);
  if v_skip.agree_count >= v_skip.needed_count then
    perform public.finish_turn(v_room_id, v_stage.ends_at);
    delete from public.discussion_skip_votes where room_id = v_room_id;
  end if;

  perform public.notify_discussion_changed(v_room_id);
end;
$$;

-- 추가 토론에 찬성하거나 반대한다. 3분의 2가 찬성하면 바로 한 바퀴 더 시작한다.
create function public.vote_more_discussion(p_code text, p_agree boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_room_id uuid := public.my_room_id(p_code);
  v_discussion public.discussions;
  v_stage record;
begin
  if p_agree is null then
    raise exception 'invalid_vote';
  end if;
  -- 마지막 두 표가 동시에 들어와도 한 표씩 센다.
  select * into v_discussion from public.discussions where room_id = v_room_id for update;
  if not found or (public.discussion_stage(v_discussion)).stage <> 'voting' then
    raise exception 'not_voting';
  end if;

  insert into public.discussion_votes (room_id, user_id, agree)
  values (v_room_id, auth.uid(), p_agree)
  on conflict (room_id, user_id) do update set agree = excluded.agree;

  v_stage := public.discussion_stage(v_discussion);
  if v_stage.agree_count >= v_stage.needed_count then
    update public.discussions set lap = lap + 1, lap_started_at = clock_timestamp()
      where room_id = v_room_id;
    delete from public.discussion_votes where room_id = v_room_id;
  end if;

  perform public.notify_discussion_changed(v_room_id);
end;
$$;

-- 지금 토론 상태. 토론이 시작된 적이 없으면 null.
create function public.get_discussion(p_code text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_room_id uuid := public.my_room_id(p_code);
  v_discussion public.discussions;
  v_stage record;
  v_speaker_id uuid;
  v_skip record;
begin
  select * into v_discussion from public.discussions where room_id = v_room_id;
  if not found then
    return null;
  end if;
  v_stage := public.discussion_stage(v_discussion);
  v_speaker_id := v_discussion.speaker_ids[v_stage.turn];
  v_skip := public.skip_vote_count(v_discussion, v_speaker_id);

  return jsonb_build_object(
    'round', v_discussion.round,
    'lap', v_discussion.lap,
    'stage', v_stage.stage,
    'speakerIds', v_discussion.speaker_ids,
    'speakerId', v_speaker_id,
    'nextSpeakerId', v_discussion.speaker_ids[v_stage.turn + 1],
    'endsAt', v_stage.ends_at,
    -- 사용자 기기의 시계가 틀려도 남은 시간을 맞게 보여주는 데 쓴다.
    'now', clock_timestamp(),
    'agreeCount', v_stage.agree_count,
    'disagreeCount', v_stage.disagree_count,
    'neededCount', v_stage.needed_count,
    'myVote', (
      select agree from public.discussion_votes
      where room_id = v_room_id and user_id = auth.uid()
    ),
    -- 발언자의 접속이 끊겼을 때만 있다.
    'skipVote', case
      when v_speaker_id is not null
        and public.is_away_from_discussion(v_room_id, v_speaker_id)
      then jsonb_build_object(
        'agreeCount', v_skip.agree_count,
        'neededCount', v_skip.needed_count,
        'agreed', exists (
          select 1 from public.discussion_skip_votes
          where room_id = v_room_id and user_id = auth.uid()
            and lap = v_discussion.lap and speaker_id = v_speaker_id
        )
      )
    end
  );
end;
$$;

-- 대시보드 -------------------------------------------------------------------

-- 한 사람의 대시보드. 남의 것은 토론 중에만, 모두에게 보이기로 한 것만 온다.
-- 숨긴 것이 있다는 사실도 알리지 않는다.
create function public.get_dashboard(p_code text, p_user_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_room_id uuid := public.my_room_id(p_code);
  v_is_mine boolean := p_user_id is not distinct from auth.uid();
  v_scenario_id text;
  v_discussion public.discussions;
  v_items jsonb;
  v_item_ids uuid[];
begin
  if not v_is_mine then
    select * into v_discussion from public.discussions where room_id = v_room_id;
    if not found or (public.discussion_stage(v_discussion)).stage = 'ended' then
      raise exception 'dashboard_closed';
    end if;
  end if;
  select scenario_id into v_scenario_id from public.rooms where id = v_room_id;

  select
    coalesce(jsonb_agg(jsonb_build_object(
      'id', i.id, 'x', i.x, 'y', i.y, 'isPublic', i.is_public, 'note', i.note,
      'clue', case when c.id is not null then jsonb_build_object(
        'id', c.id, 'title', c.title, 'body', c.body, 'imagePath', c.image_path
      ) end
    ) order by i.created_at, i.id), '[]'::jsonb),
    coalesce(array_agg(i.id), '{}')
    into v_items, v_item_ids
    from public.dashboard_items i
    left join public.room_clues rc
      on rc.room_id = i.room_id and rc.clue_id = i.clue_id and rc.owner_id = i.user_id
    left join public.scenario_clues c on c.scenario_id = v_scenario_id and c.id = rc.clue_id
    where i.room_id = v_room_id and i.user_id = p_user_id
      and (v_is_mine or i.is_public)
      -- 거래로 넘긴 카드는 대시보드에서도 사라진다.
      and (i.note is not null or c.id is not null);

  return jsonb_build_object(
    'items', v_items,
    'links', (
      select coalesce(jsonb_agg(jsonb_build_object('fromId', l.from_id, 'toId', l.to_id)
        order by l.from_id, l.to_id), '[]'::jsonb)
      from public.dashboard_links l
      where l.from_id = any (v_item_ids) and l.to_id = any (v_item_ids)
    ),
    -- 내 카드 가운데 아직 올리지 않은 것. 남의 대시보드에서는 null이다.
    'unplacedClues', case when v_is_mine then (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', c.id, 'title', c.title, 'body', c.body, 'imagePath', c.image_path
      ) order by c.sort_order, c.id), '[]'::jsonb)
      from public.room_clues rc
      join public.scenario_clues c on c.scenario_id = v_scenario_id and c.id = rc.clue_id
      where rc.room_id = v_room_id and rc.owner_id = p_user_id
        and not exists (
          select 1 from public.dashboard_items i
          where i.room_id = v_room_id and i.user_id = p_user_id and i.clue_id = rc.clue_id
        )
    ) end
  );
end;
$$;

-- 넘긴 카드는 대시보드에서도 치운다. 남겨 두면 나중에 되돌려받았을 때 예전에 공개한 그대로 다시 보인다.
create function public.remove_traded_clue_from_dashboard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.dashboard_items
    where room_id = old.room_id and user_id = old.owner_id and clue_id = old.clue_id;
  return null;
end;
$$;

revoke execute on function public.remove_traded_clue_from_dashboard()
  from public, anon, authenticated;

create trigger room_clues_owner_changed
  after update of owner_id on public.room_clues
  for each row when (old.owner_id is distinct from new.owner_id)
  execute function public.remove_traded_clue_from_dashboard();

-- 실행 권한 ------------------------------------------------------------------

revoke execute on function
  public.notify_discussion_changed(uuid),
  public.my_room_id(text),
  public.discussion_stage(public.discussions),
  public.is_away_from_discussion(uuid, uuid),
  public.skip_vote_count(public.discussions, uuid),
  public.finish_turn(uuid, timestamptz),
  public.start_discussion(uuid, int)
  from public, anon, authenticated;

revoke execute on function
  public.end_my_turn(text),
  public.stay_in_discussion(text),
  public.vote_skip_speaker(text, uuid, boolean),
  public.vote_more_discussion(text, boolean),
  public.get_discussion(text),
  public.get_dashboard(text, uuid)
  from public, anon;

grant execute on function
  public.end_my_turn(text),
  public.stay_in_discussion(text),
  public.vote_skip_speaker(text, uuid, boolean),
  public.vote_more_discussion(text, boolean),
  public.get_discussion(text),
  public.get_dashboard(text, uuid)
  to authenticated;
