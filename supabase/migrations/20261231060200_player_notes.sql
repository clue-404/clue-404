-- 인물 수첩 (#17)
--
-- 조사부터 토론까지 인물마다 알아낸 것을 한 줄에 하나씩 적는다.
--
-- 누가 무엇을 할 수 있나
-- - player_notes: 적은 본인만 읽고 고친다. 방장이나 발언 차례와 상관없이 남에게는 보이지 않는다.

create table public.player_notes (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null,
  user_id uuid not null default auth.uid(),
  -- 누구에 대한 메모인지. 비어 있으면 '사건 메모'다.
  about_user_id uuid,
  -- 적은 단계. 말이 언제 바뀌었는지 돌아볼 때 쓴다.
  phase text not null
    check (phase in ('investigation-1', 'discussion-1', 'investigation-2', 'discussion-2')),
  -- 대시보드 메모로 그대로 옮길 수 있게 길이를 맞춘다.
  body text not null check (char_length(btrim(body)) between 1 and 200),
  is_suspicious boolean not null default false,
  created_at timestamptz not null default now(),
  foreign key (room_id, user_id)
    references public.room_players (room_id, user_id) on delete cascade,
  foreign key (room_id, about_user_id)
    references public.room_players (room_id, user_id) on delete set null (about_user_id)
);

create index player_notes_owner_idx on public.player_notes (room_id, user_id, created_at);
create index player_notes_about_idx on public.player_notes (room_id, about_user_id);

alter table public.player_notes enable row level security;

revoke all on public.player_notes from anon, authenticated;
grant select, delete on public.player_notes to authenticated;
grant insert (room_id, about_user_id, phase, body, is_suspicious) on public.player_notes
  to authenticated;
grant update (body, is_suspicious) on public.player_notes to authenticated;

create policy "본인 것만" on public.player_notes for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
