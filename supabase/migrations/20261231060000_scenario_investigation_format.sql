-- 조사 양식 (#17)
--
-- 이야기마다 달라지는 조사 내용을 담는 틀이다. 게임 규칙 코드는 이 표만 읽으므로,
-- 새 이야기는 표에 행을 넣기만 하면 된다. 나중에 게임 메이커가 이 표를 채운다.
--
-- 누가 무엇을 할 수 있나
-- - 세 표 모두 클라이언트가 직접 읽거나 쓰지 못한다. 단서 내용은 비밀이다.
-- - 게임 중에는 get_investigation 함수가 그 사람이 볼 수 있는 것만 골라서 준다.

-- 이야기별 규칙. 행이 없으면 아래 기본값과 같다.
create table public.scenario_rules (
  scenario_id text primary key references public.scenarios (id) on delete cascade,
  -- 1차, 2차 조사 시간(초)
  investigation_seconds int[] not null default '{600,600}'
    check (cardinality(investigation_seconds) = 2 and 0 < all (investigation_seconds)),
  -- 조사마다 받는 토큰. 남은 토큰은 다음 조사로 넘어가지 않는다.
  tokens_per_round int not null default 3 check (tokens_per_round between 0 and 20),
  -- 조사 한 번에 한 사람이 같은 장소에서 뽑을 수 있는 토큰 단서 수
  token_clues_per_place int not null default 1 check (token_clues_per_place between 1 and 20),
  -- 문을 한 번 잠갔을 때 잠겨 있는 시간(초)
  lock_seconds int not null default 60 check (lock_seconds between 10 and 600),
  -- 위에서 내려다본 도면 그림(가로세로 7:5). 없으면 네모난 방으로 보여준다.
  plan_image_path text
);

-- 장소. 중앙홀은 이야기마다 하나이고, 조사는 모두 중앙홀에서 시작한다.
create table public.scenario_places (
  scenario_id text not null references public.scenarios (id) on delete cascade,
  id text not null,
  sort_order int not null,
  name text not null check (char_length(name) between 1 and 20),
  is_hall boolean not null default false,
  -- 장소에 들어갔을 때 보이는 그림. 없으면 기본 그림을 보여준다.
  image_path text,
  -- 도면에서의 위치와 크기. 도면 전체를 100 x 100으로 본다.
  plan_x numeric not null check (plan_x >= 0),
  plan_y numeric not null check (plan_y >= 0),
  plan_width numeric not null check (plan_width > 0),
  plan_height numeric not null check (plan_height > 0),
  primary key (scenario_id, id),
  unique (scenario_id, sort_order),
  check (plan_x + plan_width <= 100 and plan_y + plan_height <= 100)
);

create unique index scenario_places_one_hall_key
  on public.scenario_places (scenario_id) where is_hall;

-- 단서. shared는 누구나 한 장씩 가져갈 수 있고 방에 그대로 남는다. token은 토큰을 낸 한 사람이 가져간다.
create table public.scenario_clues (
  scenario_id text not null,
  id text not null,
  place_id text not null,
  sort_order int not null,
  kind text not null check (kind in ('shared', 'token')),
  -- 나오는 조사 차수. 비우면 1차와 2차 모두 나온다.
  round int check (round in (1, 2)),
  title text not null check (char_length(title) between 1 and 40),
  body text not null,
  image_path text,
  -- 가져갈 때 내는 토큰. 공용 단서는 0이다.
  token_cost int not null default 0,
  primary key (scenario_id, id),
  foreign key (scenario_id, place_id)
    references public.scenario_places (scenario_id, id) on delete cascade,
  check ((kind = 'shared' and token_cost = 0) or (kind = 'token' and token_cost > 0))
);

create index scenario_clues_place_idx on public.scenario_clues (scenario_id, place_id);

alter table public.scenario_rules enable row level security;
alter table public.scenario_places enable row level security;
alter table public.scenario_clues enable row level security;

revoke all on public.scenario_rules, public.scenario_places, public.scenario_clues
  from anon, authenticated;
