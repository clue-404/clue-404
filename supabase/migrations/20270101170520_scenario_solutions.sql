-- 진상 공개: 투표 집계와 정답
--
-- 누가 무엇을 할 수 있나
-- - scenario_solutions: 아무도 직접 읽거나 쓰지 못한다. 범인과 사건의 진상이 들어 있다.
-- - get_room_result: 방 참가자가 부른다. 그 방의 모두가 범인을 지목한 뒤에만
--   범인, 진상, 인물별 득표수를 돌려준다. 누가 누구를 골랐는지는 주지 않는다.

create table public.scenario_solutions (
  scenario_id text primary key references public.scenarios (id) on delete cascade,
  -- 범인인 인물
  culprit_character_id text not null,
  -- 사건의 진상. 문단마다 한 칸
  truth text[] not null,
  foreign key (scenario_id, culprit_character_id)
    references public.scenario_characters (scenario_id, id) on delete cascade
);

alter table public.scenario_solutions enable row level security;

-- 정책을 두지 않는다. 읽는 길은 get_room_result 하나뿐이다.
revoke all on public.scenario_solutions from anon, authenticated;

-- 이 방의 진상 공개 내용. 모두 지목하기 전에는 result_not_ready로 거절한다.
-- 참가하지 않은 방은 없는 방과 똑같이 답한다.
-- 돌려주는 값: { culprit_character_id, truth: [문단], votes: { 인물 id: 득표수 } }
create function public.get_room_result(p_code text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_room public.rooms;
  v_solution public.scenario_solutions;
  v_votes jsonb;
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

  if exists (select 1 from public.room_players where room_id = v_room.id and voted_at is null) then
    raise exception 'result_not_ready';
  end if;

  select * into v_solution from public.scenario_solutions where scenario_id = v_room.scenario_id;
  if not found then
    raise exception 'solution_not_found';
  end if;

  select coalesce(jsonb_object_agg(t.character_id, t.votes), '{}'::jsonb) into v_votes
  from (
    select character_id, count(*)::int as votes
    from public.votes
    where room_id = v_room.id
    group by character_id
  ) t;

  return jsonb_build_object(
    'culprit_character_id', v_solution.culprit_character_id,
    'truth', to_jsonb(v_solution.truth),
    'votes', v_votes
  );
end;
$$;

revoke execute on function public.get_room_result(text) from public, anon;
grant execute on function public.get_room_result(text) to authenticated;

-- 블랙우드 예시 진상 ---------------------------------------------------------

insert into public.scenario_solutions (scenario_id, culprit_character_id, truth) values
  (
    'blackwood', 'doctor',
    array[
      '범인은 주치의 강도윤이었다. 피해자가 유언장을 고쳐 자신에게 남기기로 한 병원 지원금을 끊으려 하자, 그날 처방한 수면제를 위스키에 섞었다.',
      '정전은 서재의 유언장 초안을 가져가기 위해 그가 일으킨 것이었다.'
    ]
  );
