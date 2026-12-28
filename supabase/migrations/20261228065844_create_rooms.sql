-- 방 만들기와 코드로 참가 (#2)
--
-- 누가 무엇을 할 수 있나
-- - scenarios: 누구나 읽는다. 아무도 쓰지 못한다.
-- - rooms, room_players: 그 방 참가자만 읽는다. 클라이언트는 직접 쓰지 못하고
--   create_room, join_room 함수로만 바뀐다.
-- - 방을 만든 사람도 방에 들어가 닉네임을 정한 뒤 join_room으로 참가한다.

-- 시나리오 ----------------------------------------------------------------

create table public.scenarios (
  id text primary key,
  title text not null,
  max_players int not null check (max_players between 2 and 12)
);

alter table public.scenarios enable row level security;

revoke all on public.scenarios from anon, authenticated;
grant select on public.scenarios to anon, authenticated;

create policy "누구나 시나리오 목록을 읽는다"
  on public.scenarios for select
  to anon, authenticated
  using (true);

insert into public.scenarios (id, title, max_players) values
  ('blackwood', '블랙우드 저택 살인 사건', 5),
  ('lighthouse', '해무 속 등대', 4);

-- 방 ----------------------------------------------------------------------

create table public.rooms (
  id uuid primary key default gen_random_uuid(),
  -- 헷갈리는 0, O, 1, I를 뺀 4자리
  code text not null unique check (code ~ '^[A-HJ-NP-Z2-9]{4}$'),
  scenario_id text not null references public.scenarios (id),
  host_id uuid not null references auth.users (id) on delete cascade,
  status text not null default 'waiting' check (status in ('waiting', 'playing', 'finished')),
  created_at timestamptz not null default now()
);

create table public.room_players (
  room_id uuid not null references public.rooms (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  nickname text not null check (char_length(nickname) between 2 and 10),
  is_host boolean not null default false,
  joined_at timestamptz not null default now(),
  primary key (room_id, user_id)
);

create index room_players_user_id_idx on public.room_players (user_id);

alter table public.rooms enable row level security;
alter table public.room_players enable row level security;

revoke all on public.rooms, public.room_players from anon, authenticated;
grant select on public.rooms, public.room_players to authenticated;

-- 지금 요청한 사람이 그 방 참가자인지. auth.uid()로만 판단한다.
-- room_players 정책 안에서 room_players를 다시 읽으면 무한 재귀가 나서 security definer로 만든다.
create function public.is_room_member(p_room_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.room_players
    where room_id = p_room_id and user_id = auth.uid()
  );
$$;

revoke execute on function public.is_room_member(uuid) from public, anon;
grant execute on function public.is_room_member(uuid) to authenticated;

create policy "참가자만 방을 읽는다"
  on public.rooms for select
  to authenticated
  using (public.is_room_member(id));

create policy "참가자만 같은 방 참가자 목록을 읽는다"
  on public.room_players for select
  to authenticated
  using (public.is_room_member(room_id));

-- 방 만들기 -----------------------------------------------------------------

-- 방을 만들고 방 코드를 돌려준다. 만든 사람도 방에 들어가 닉네임을 정하고 join_room으로 참가한다.
create function public.create_room(p_scenario_id text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_chars constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_code text;
  v_room_id uuid;
begin
  if v_user_id is null then
    raise exception 'not_signed_in';
  end if;
  if not exists (select 1 from public.scenarios where id = p_scenario_id) then
    raise exception 'scenario_not_found';
  end if;

  -- 겹치지 않는 코드가 나올 때까지 다시 뽑는다.
  for i in 1..20 loop
    select string_agg(substr(v_chars, 1 + floor(random() * length(v_chars))::int, 1), '')
      into v_code
      from generate_series(1, 4);

    insert into public.rooms (code, scenario_id, host_id)
    values (v_code, p_scenario_id, v_user_id)
    on conflict (code) do nothing
    returning id into v_room_id;

    exit when v_room_id is not null;
  end loop;

  if v_room_id is null then
    raise exception 'room_code_exhausted';
  end if;

  return v_code;
end;
$$;

revoke execute on function public.create_room(text) from public, anon;
grant execute on function public.create_room(text) to authenticated;

-- 코드로 참가 ---------------------------------------------------------------

-- 이미 참가한 방이면 닉네임만 바꾸고 그대로 들어간다.
-- 방을 만든 사람은 방장으로 들어가고, 아직 안 들어왔으면 자리 하나를 남겨 둔다.
create function public.join_room(p_code text, p_nickname text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_nickname text := btrim(p_nickname);
  v_room public.rooms;
  v_max_players int;
  v_player_count int;
  v_is_host boolean;
begin
  if v_user_id is null then
    raise exception 'not_signed_in';
  end if;
  if char_length(v_nickname) not between 2 and 10 then
    raise exception 'invalid_nickname';
  end if;

  -- 동시에 여러 명이 들어와도 인원 검사가 꼬이지 않게 방 행을 잠근다.
  select * into v_room from public.rooms where code = upper(btrim(p_code)) for update;
  if not found then
    raise exception 'room_not_found';
  end if;

  if exists (select 1 from public.room_players where room_id = v_room.id and user_id = v_user_id) then
    update public.room_players set nickname = v_nickname
    where room_id = v_room.id and user_id = v_user_id;
    return v_room.code;
  end if;

  if v_room.status <> 'waiting' then
    raise exception 'room_started';
  end if;

  v_is_host := v_room.host_id = v_user_id;

  select max_players into v_max_players from public.scenarios where id = v_room.scenario_id;
  select count(*) into v_player_count from public.room_players where room_id = v_room.id;
  if not v_is_host and not exists (
    select 1 from public.room_players where room_id = v_room.id and user_id = v_room.host_id
  ) then
    v_player_count := v_player_count + 1;
  end if;
  if v_player_count >= v_max_players then
    raise exception 'room_full';
  end if;

  insert into public.room_players (room_id, user_id, nickname, is_host)
  values (v_room.id, v_user_id, v_nickname, v_is_host);

  return v_room.code;
end;
$$;

revoke execute on function public.join_room(text, text) from public, anon;
grant execute on function public.join_room(text, text) to authenticated;
