-- 투표 현황 (#9)
--
-- 누가 무엇을 할 수 있나
-- - room_players.voted_at: 같은 방 참가자가 읽는다. 누가 표를 냈는지만 알 수 있고,
--   누구를 골랐는지는 votes에 있어서 여전히 본인만 읽는다.
-- - 클라이언트는 직접 쓰지 못하고 submit_vote 함수가 표를 넣으면서 같이 채운다.

alter table public.room_players add column voted_at timestamptz;

-- 이미 낸 표가 있으면 그 시각으로 채운다.
update public.room_players p
set voted_at = v.created_at
from public.votes v
where v.room_id = p.room_id and v.voter_id = p.user_id;

-- 범인을 지목한다. 한 번 내면 다시 낼 수 없다. 표를 낸 시각을 참가자에 남긴다.
-- 참가하지 않은 방은 없는 방과 똑같이 답한다.
-- TODO: 게임 단계가 생기면 범인 지목 단계에서만 받는다.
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

  select * into v_room from public.rooms where code = upper(btrim(p_code));
  if not found then
    raise exception 'room_not_found';
  end if;
  if not exists (select 1 from public.room_players where room_id = v_room.id and user_id = v_user_id) then
    raise exception 'room_not_found';
  end if;

  if v_room.status = 'finished' then
    raise exception 'room_finished';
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
end;
$$;
