-- 인물 공개 정보 (#4)
--
-- 누가 무엇을 할 수 있나
-- - scenario_characters: 누구나 읽는다. 아무도 쓰지 못한다.
-- - 대기실과 이야기 상세에 보여줄 공개 정보만 둔다. 비밀 설정은 넣지 않는다.

create table public.scenario_characters (
  scenario_id text not null references public.scenarios (id) on delete cascade,
  id text not null,
  -- 화면에 보여줄 순서
  sort_order int not null,
  name text not null,
  role text not null,
  -- 대기실에서 보여줄 한 줄 소개
  intro text not null,
  -- 초상화 이미지 경로. 없으면 이름 첫 글자를 보여준다.
  portrait_path text,
  -- 피해자처럼 소개에는 나오지만 플레이어가 맡지 않는 인물은 false
  is_playable boolean not null default true,
  primary key (scenario_id, id),
  unique (scenario_id, sort_order)
);

alter table public.scenario_characters enable row level security;

revoke all on public.scenario_characters from anon, authenticated;
grant select on public.scenario_characters to anon, authenticated;

create policy "누구나 인물 공개 정보를 읽는다"
  on public.scenario_characters for select
  to anon, authenticated
  using (true);

insert into public.scenario_characters (scenario_id, id, sort_order, name, role, intro) values
  ('blackwood', 'butler', 1, '한서진', '저택의 집사', '30년째 저택을 지켜 온 사람. 열쇠 꾸러미를 늘 지니고 있다.'),
  ('blackwood', 'brother', 2, '윤태오', '피해자의 동생', '유산 문제로 형과 크게 다툰 지 일주일이 지났다.'),
  ('blackwood', 'doctor', 3, '강도윤', '주치의', '그날 밤 피해자에게 수면제를 처방했다.'),
  ('blackwood', 'tutor', 4, '정하린', '가정교사', '저택에 온 지 석 달. 서재 출입이 허락된 몇 안 되는 사람이다.'),
  ('blackwood', 'gardener', 5, '오민재', '정원사', '정전 직전 온실 쪽에서 누군가를 봤다고 한다.');
