-- 블랙우드 예시의 조사 장소와 단서
--
-- 조사 양식(scenario_places, scenario_clues)에 넣는 예시 데이터다. 권한은 바꾸지 않는다.
-- 장소가 있어야 게임을 시작할 수 있다. 단서 id에는 내용이 드러나지 않게 번호만 쓴다.

insert into public.scenario_places
  (scenario_id, id, sort_order, name, is_hall, plan_x, plan_y, plan_width, plan_height) values
  ('blackwood', 'hall', 1, '중앙홀', true, 0, 40, 100, 20),
  ('blackwood', 'kitchen', 2, '주방', false, 0, 0, 45, 40),
  ('blackwood', 'living', 3, '거실', false, 55, 0, 45, 40),
  ('blackwood', 'study', 4, '서재', false, 0, 60, 45, 40);

insert into public.scenario_clues
  (scenario_id, id, place_id, sort_order, kind, round, title, body, token_cost) values
  ('blackwood', 'c1', 'kitchen', 1, 'token', 1, '빈 약병', '수면제 라벨이 붙은 빈 병. 처방일은 사건 당일이다.', 2),
  ('blackwood', 'c2', 'kitchen', 2, 'token', 1, '씻지 않은 컵', '싱크대에 컵 두 개가 남아 있다.', 1),
  ('blackwood', 'c3', 'living', 1, 'token', 1, '멈춘 회중시계', '11시 42분에 멈춰 있다.', 1),
  ('blackwood', 'c4', 'kitchen', 3, 'token', 2, '젖은 장화', '뒷문 옆에 진흙 묻은 장화가 놓여 있다.', 1),
  ('blackwood', 'c5', 'study', 1, 'token', 2, '찢어진 편지', '“자정에 온실에서”라는 문장만 남아 있다.', 2),
  ('blackwood', 'c6', 'study', 2, 'token', 2, '유언장 초안', '수정 날짜가 사건 전날로 되어 있다.', 2);
