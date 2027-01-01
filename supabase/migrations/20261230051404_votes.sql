-- 범인 지목 제출 (#8)
--
-- 누가 무엇을 할 수 있나
-- - votes: 자기 표만 읽는다. 같은 방 참가자라도 다른 사람의 표는 읽지 못한다.
--   클라이언트는 직접 쓰지 못하고 submit_vote 함수로만 생긴다.
-- - 한 방에서 한 사람은 한 번만 낸다. 낸 표는 바꾸거나 지울 수 없다.

create table public.votes (
  room_id uuid not null references public.rooms (id) on delete cascade,
  voter_id uuid not null references auth.users (id) on delete cascade,
  -- 범인으로 지목한 인물
  character_id text not null,
  created_at timestamptz not null default now(),
  primary key (room_id, voter_id)
);

alter table public.votes enable row level security;

revoke all on public.votes from anon, authenticated;
grant select on public.votes to authenticated;

create policy "자기 표만 읽는다"
  on public.votes for select
  to authenticated
  using (voter_id = (select auth.uid()));

-- 범인을 지목한다. 한 번 내면 다시 낼 수 없다.
-- 참가하지 않은 방은 없는 방과 똑같이 답한다.
-- TODO: 게임 단계가 생기면 범인 지목 단계에서만 받는다.
create function public.submit_vote(p_code text, p_character_id text)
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
end;
$$;

revoke execute on function public.submit_vote(text, text) from public, anon;
grant execute on function public.submit_vote(text, text) to authenticated;
