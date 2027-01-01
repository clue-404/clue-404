-- 대기실 실시간 연결 (#15)
--
-- 방마다 private 채널 하나를 쓴다. 채널 이름은 'room:<방 id>'.
--
-- 누가 듣고 누가 보낼 수 있나
-- - 듣기(Broadcast, Presence): 그 방 참가자만.
-- - 보내기: 참가자는 Presence(접속 표시)만 보낸다. Broadcast는 DB만 보낸다.
-- - Presence 내용은 클라이언트가 정하므로 접속 표시에만 쓰고, 게임 규칙 판단에는 쓰지 않는다.

create policy "참가자만 방 채널을 듣는다"
  on realtime.messages for select
  to authenticated
  using (
    extension in ('broadcast', 'presence')
    and exists (
      select 1 from public.room_players
      where user_id = (select auth.uid())
        and 'room:' || room_id::text = (select realtime.topic())
    )
  );

create policy "참가자만 방 채널에 접속 표시를 보낸다"
  on realtime.messages for insert
  to authenticated
  with check (
    extension = 'presence'
    and exists (
      select 1 from public.room_players
      where user_id = (select auth.uid())
        and 'room:' || room_id::text = (select realtime.topic())
    )
  );

-- 참가자가 바뀌면 그 방 채널에 알린다. 바뀌었다는 사실만 보내고, 내용은 각자 RLS를 거쳐 다시 읽는다.
create function public.notify_room_players_changed()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform realtime.send('{}'::jsonb, 'players_changed', 'room:' || c.room_id::text, true)
  from (select distinct room_id from changed) as c;
  return null;
end;
$$;

revoke execute on function public.notify_room_players_changed() from public, anon, authenticated;

-- 한 번에 여러 행이 바뀌어도(방장 넘기기) 알림은 한 번만 간다.
create trigger room_players_notify_insert
  after insert on public.room_players
  referencing new table as changed
  for each statement execute function public.notify_room_players_changed();

create trigger room_players_notify_update
  after update on public.room_players
  referencing new table as changed
  for each statement execute function public.notify_room_players_changed();

create trigger room_players_notify_delete
  after delete on public.room_players
  referencing old table as changed
  for each statement execute function public.notify_room_players_changed();
