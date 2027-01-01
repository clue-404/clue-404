-- 대기실 인물 선택 저장 (#4)
--
-- 누가 무엇을 할 수 있나
-- - room_players.character_id: 같은 방 참가자만 읽는다(기존 정책 그대로).
--   클라이언트는 직접 쓰지 못하고 select_character 함수로만 바뀐다.
-- - 한 방에서 한 인물은 한 명만 맡는다.

alter table public.room_players add column character_id text;

create unique index room_players_room_character_key
  on public.room_players (room_id, character_id)
  where character_id is not null;

-- 인물을 고른다. p_character_id를 비우면 고른 인물을 해제한다.
-- 참가하지 않은 방은 없는 방과 똑같이 답한다.
create function public.select_character(p_code text, p_character_id text default null)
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

  -- 같은 인물을 동시에 골라도 한 명만 성공하게 방 행을 잠근다.
  select * into v_room from public.rooms where code = upper(btrim(p_code)) for update;
  if not found then
    raise exception 'room_not_found';
  end if;
  if not exists (select 1 from public.room_players where room_id = v_room.id and user_id = v_user_id) then
    raise exception 'room_not_found';
  end if;

  if v_room.status <> 'waiting' then
    raise exception 'room_started';
  end if;

  if p_character_id is not null then
    if not exists (
      select 1 from public.scenario_characters
      where scenario_id = v_room.scenario_id and id = p_character_id and is_playable
    ) then
      raise exception 'character_not_found';
    end if;
    if exists (
      select 1 from public.room_players
      where room_id = v_room.id and character_id = p_character_id and user_id <> v_user_id
    ) then
      raise exception 'character_taken';
    end if;
  end if;

  update public.room_players set character_id = p_character_id
  where room_id = v_room.id and user_id = v_user_id;
end;
$$;

revoke execute on function public.select_character(text, text) from public, anon;
grant execute on function public.select_character(text, text) to authenticated;
