-- 대기실 채팅 (#16)
--
-- 누가 무엇을 할 수 있나
-- - room_messages: 그 방 참가자만 읽는다. 늦게 들어온 사람도 이전 대화를 본다.
--   클라이언트는 직접 쓰지 못하고 send_message 함수로만 추가된다. 고치거나 지울 수 없다.
-- - 새 메시지는 방 채널(20261231012839_room_realtime.sql)로 그 방 참가자에게만 간다.

create table public.room_messages (
  id bigint generated always as identity primary key,
  room_id uuid not null references public.rooms (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  -- 보낼 때의 닉네임. 나간 사람의 메시지도 이름이 남는다.
  nickname text not null,
  body text not null check (char_length(body) between 1 and 200),
  created_at timestamptz not null default now()
);

create index room_messages_room_id_id_idx on public.room_messages (room_id, id desc);

alter table public.room_messages enable row level security;

revoke all on public.room_messages from anon, authenticated;
grant select on public.room_messages to authenticated;

create policy "참가자만 같은 방 메시지를 읽는다"
  on public.room_messages for select
  to authenticated
  using (public.is_room_member(room_id));

-- 메시지를 보내고 저장된 메시지를 돌려준다. 닉네임은 참가자 정보에서 가져온다.
-- 참가하지 않은 방은 없는 방과 똑같이 답한다.
create function public.send_message(p_code text, p_body text)
returns public.room_messages
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_body text := btrim(p_body, E' \t\r\n');
  v_room_id uuid;
  v_nickname text;
  v_message public.room_messages;
begin
  if v_user_id is null then
    raise exception 'not_signed_in';
  end if;
  if v_body is null or char_length(v_body) not between 1 and 200 then
    raise exception 'invalid_message';
  end if;

  select p.room_id, p.nickname into v_room_id, v_nickname
    from public.room_players p
    join public.rooms r on r.id = p.room_id
    where r.code = upper(btrim(p_code)) and p.user_id = v_user_id;
  if not found then
    raise exception 'room_not_found';
  end if;

  insert into public.room_messages (room_id, user_id, nickname, body)
  values (v_room_id, v_user_id, v_nickname, v_body)
  returning * into v_message;

  return v_message;
end;
$$;

revoke execute on function public.send_message(text, text) from public, anon;
grant execute on function public.send_message(text, text) to authenticated;

-- 새 메시지를 그 방 채널로 보낸다.
create function public.notify_room_message_created()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform realtime.send(
    jsonb_build_object(
      'id', new.id,
      'user_id', new.user_id,
      'nickname', new.nickname,
      'body', new.body,
      'created_at', new.created_at
    ),
    'message_created',
    'room:' || new.room_id::text,
    true
  );
  return null;
end;
$$;

revoke execute on function public.notify_room_message_created() from public, anon, authenticated;

create trigger room_messages_notify_insert
  after insert on public.room_messages
  for each row execute function public.notify_room_message_created();
