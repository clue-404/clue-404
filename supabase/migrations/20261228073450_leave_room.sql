-- 방 나가기
--
-- - 대기 중인 방에서만 나갈 수 있다.
-- - 방장이 나가면 가장 먼저 들어온 참가자가 방장이 된다.
-- - 마지막 참가자가 나가면 방을 지운다.
-- - 참가하지 않은 방이면 아무것도 하지 않는다.
create function public.leave_room(p_code text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_room public.rooms;
  v_next_host uuid;
begin
  if v_user_id is null then
    raise exception 'not_signed_in';
  end if;

  select * into v_room from public.rooms where code = upper(btrim(p_code)) for update;
  if not found then
    raise exception 'room_not_found';
  end if;

  if not exists (select 1 from public.room_players where room_id = v_room.id and user_id = v_user_id) then
    return;
  end if;

  if v_room.status <> 'waiting' then
    raise exception 'room_started';
  end if;

  delete from public.room_players where room_id = v_room.id and user_id = v_user_id;

  if v_room.host_id = v_user_id then
    select user_id into v_next_host
      from public.room_players
      where room_id = v_room.id
      order by joined_at
      limit 1;

    if v_next_host is null then
      delete from public.rooms where id = v_room.id;
    else
      update public.rooms set host_id = v_next_host where id = v_room.id;
      update public.room_players set is_host = (user_id = v_next_host) where room_id = v_room.id;
    end if;
  end if;
end;
$$;

revoke execute on function public.leave_room(text) from public, anon;
grant execute on function public.leave_room(text) to authenticated;
