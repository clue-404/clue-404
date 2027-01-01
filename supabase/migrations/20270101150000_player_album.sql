-- 인물 사진첩 (#17, #18)
--
-- 다른 참가자가 공개한 카드와 메모, 나에게 보여준 카드를 한곳에서 다시 본다.
--
-- 누가 무엇을 할 수 있나
-- - get_player_album: 같은 방 참가자만 읽는다. 대시보드에서 모두에게 보이기로 한 것과
--   나에게 보여준 카드만 내용이 온다. 나머지 카드는 장수만 온다.
-- - 장수는 단계가 시작할 때의 것이다. 지금 장수를 주면 남의 거래가 드러난다.
-- - phase_hands: 클라이언트가 직접 읽거나 쓰지 못한다.

-- 조사나 토론이 시작할 때 가지고 있던 토큰 카드
create table public.phase_hands (
  room_id uuid not null,
  user_id uuid not null,
  phase text not null
    check (phase in ('investigation-1', 'discussion-1', 'investigation-2', 'discussion-2')),
  clue_ids text[] not null,
  primary key (room_id, user_id),
  foreign key (room_id, user_id)
    references public.room_players (room_id, user_id) on delete cascade
);

alter table public.phase_hands enable row level security;
revoke all on public.phase_hands from anon, authenticated;

-- 조사나 토론이 시작되면 저절로 적어 둔다. 인자는 단계 이름의 앞부분이다.
create function public.remember_hands()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.phase_hands (room_id, user_id, phase, clue_ids)
  select p.room_id, p.user_id, tg_argv[0] || '-' || new.round,
    array(
      select c.clue_id from public.room_clues c
      where c.room_id = p.room_id and c.owner_id = p.user_id
    )
    from public.room_players p where p.room_id = new.room_id
  on conflict (room_id, user_id)
    do update set phase = excluded.phase, clue_ids = excluded.clue_ids;
  return null;
end;
$$;

create trigger investigations_remember_hands
  after insert or update on public.investigations
  for each row execute function public.remember_hands('investigation');
create trigger discussions_remember_hands
  after insert on public.discussions
  for each row execute function public.remember_hands('discussion');

-- 모두에게 공개한 카드는 직접 보여주지 않았어도 달라고 할 수 있다.
create or replace function public.can_request_clue(
  p_room_id uuid, p_viewer_id uuid, p_owner_id uuid, p_clue_id text
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.room_clues c
    where c.room_id = p_room_id and c.clue_id = p_clue_id and c.owner_id = p_owner_id
      and (
        exists (
          select 1 from public.dashboard_items d
          where d.room_id = c.room_id and d.user_id = c.owner_id and d.clue_id = c.clue_id
            and d.is_public
        )
        or exists (
          select 1
          from public.clue_showings s
          join public.investigations i on i.room_id = s.room_id and i.round = s.round
          where s.room_id = c.room_id and s.clue_id = c.clue_id
            and s.viewer_id = p_viewer_id and s.shown_by = c.owner_id
        )
      )
  );
$$;

create function public.get_player_album(p_code text, p_user_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_room_id uuid := public.my_room_id(p_code);
  v_scenario_id text;
  v_public_ids text[];
  v_shown_ids text[];
  v_hand public.phase_hands;
begin
  if not exists (
    select 1 from public.room_players where room_id = v_room_id and user_id = p_user_id
  ) then
    raise exception 'player_not_found';
  end if;
  select scenario_id into v_scenario_id from public.rooms where id = v_room_id;

  -- 올려 두기만 하고 가지지 않은 카드는 세지 않는다.
  v_public_ids := array(
    select d.clue_id from public.dashboard_items d
    join public.player_clues(v_room_id, p_user_id) pc on pc.clue_id = d.clue_id
    where d.room_id = v_room_id and d.user_id = p_user_id and d.is_public
  );
  -- 전에 본 기록이라 지금은 다른 사람의 카드일 수 있다. 그 사실은 알리지 않는다.
  v_shown_ids := array(
    select s.clue_id from public.clue_showings s
    where s.room_id = v_room_id and s.viewer_id = auth.uid() and s.shown_by = p_user_id
      and s.clue_id <> all (v_public_ids)
  );
  select * into v_hand from public.phase_hands where room_id = v_room_id and user_id = p_user_id;

  -- TODO: dev의 인물 정보(#4)가 합쳐지면 소개와 초상화도 같이 준다. 비밀 설정은 주지 않는다.
  return jsonb_build_object(
    'publicClues', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', c.id, 'title', c.title, 'body', c.body, 'imagePath', c.image_path,
        'isShared', c.kind = 'shared',
        'requestable', public.can_request_clue(v_room_id, auth.uid(), p_user_id, c.id)
      ) order by c.sort_order, c.id), '[]'::jsonb)
      from public.scenario_clues c
      where c.scenario_id = v_scenario_id and c.id = any (v_public_ids)
    ),
    'shownClues', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', c.id, 'title', c.title, 'body', c.body, 'imagePath', c.image_path,
        'isShared', c.kind = 'shared'
      ) order by c.sort_order, c.id), '[]'::jsonb)
      from public.scenario_clues c
      where c.scenario_id = v_scenario_id and c.id = any (v_shown_ids)
    ),
    'publicNotes', (
      select coalesce(jsonb_agg(d.note order by d.created_at, d.id), '[]'::jsonb)
      from public.dashboard_items d
      where d.room_id = v_room_id and d.user_id = p_user_id and d.is_public
        and btrim(d.note) <> ''
    ),
    'hidden', jsonb_build_object(
      'phase', v_hand.phase,
      'count', (
        select count(*) from unnest(v_hand.clue_ids) as h (clue_id)
        where h.clue_id <> all (v_public_ids || v_shown_ids)
      )
    )
  );
end;
$$;

revoke execute on function public.remember_hands() from public, anon, authenticated;
revoke execute on function public.get_player_album(text, uuid) from public, anon;
grant execute on function public.get_player_album(text, uuid) to authenticated;
