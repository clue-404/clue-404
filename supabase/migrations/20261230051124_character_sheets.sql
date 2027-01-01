-- 인물 소개서 (#5)
--
-- 누가 무엇을 할 수 있나
-- - character_sheet_sections: 그 인물을 맡은 참가자만 읽는다. 아무도 쓰지 못한다.
-- - 같은 방 참가자라도 다른 사람이 맡은 인물의 소개서는 읽지 못한다.

-- 소개서 묶음 ---------------------------------------------------------------
-- 소개서는 제목과 본문으로 된 묶음 여러 개다. 어떤 묶음을 둘지는 이야기마다 정한다.
-- (예: 당신은 누구인가, 목표, 숨길 것, 먼저 손에 넣을 것)

create table public.character_sheet_sections (
  scenario_id text not null,
  character_id text not null,
  -- 소개서에 실을 순서
  sort_order int not null,
  title text not null,
  -- 본문. 문단마다 한 칸
  body text[] not null,
  primary key (scenario_id, character_id, sort_order),
  foreign key (scenario_id, character_id)
    references public.scenario_characters (scenario_id, id) on delete cascade
);

alter table public.character_sheet_sections enable row level security;

revoke all on public.character_sheet_sections from anon, authenticated;
grant select on public.character_sheet_sections to authenticated;

-- 지금 요청한 사람이 어느 방에서든 이 인물을 맡고 있는지. auth.uid()로만 판단한다.
-- TODO: 게임 시작 기능이 생기면 시작한 방만 인정한다. 지금은 대기실에서 인물을 바꿔 가며 읽을 수 있다.
create function public.plays_character(p_scenario_id text, p_character_id text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.room_players rp
    join public.rooms r on r.id = rp.room_id
    where rp.user_id = auth.uid()
      and rp.character_id = p_character_id
      and r.scenario_id = p_scenario_id
  );
$$;

revoke execute on function public.plays_character(text, text) from public, anon;
grant execute on function public.plays_character(text, text) to authenticated;

create policy "맡은 사람만 인물 소개서를 읽는다"
  on public.character_sheet_sections for select
  to authenticated
  using (public.plays_character(scenario_id, character_id));

-- 블랙우드 예시 소개서 -----------------------------------------------------

insert into public.character_sheet_sections (scenario_id, character_id, sort_order, title, body) values
  (
    'blackwood', 'butler', 1, '당신은 누구인가',
    array[
      '당신은 30년째 블랙우드 저택을 지켜 온 집사다. 저택의 모든 열쇠를 가지고 있고, 피해자의 일과를 누구보다 잘 안다.',
      '그날 밤 11시쯤, 당신은 피해자의 부탁으로 서재에 위스키를 가져다주었다. 그때 피해자는 누군가와 통화하며 언성을 높이고 있었다.'
    ]
  ),
  (
    'blackwood', 'butler', 2, '목표',
    array[
      '범인을 찾아낸다.',
      '당신이 서재 열쇠를 잠시 잃어버렸던 사실을 들키지 않는다.'
    ]
  ),
  (
    'blackwood', 'butler', 3, '개인 단서',
    array[
      '열쇠 꾸러미. 서재 열쇠만 고리에서 빠져 있다가, 자정 직전 제자리에 돌아와 있었다.',
      '위스키 잔. 피해자에게 가져다준 잔은 두 개였다. 피해자는 한 잔만 부탁했다.'
    ]
  ),
  (
    'blackwood', 'brother', 1, '당신은 누구인가',
    array[
      '당신은 피해자 이현우의 동생이다. 일주일 전 유산 문제로 형과 크게 다퉜고, 그 뒤로 말을 섞지 않았다.',
      '그날 밤 당신은 화해하려고 형에게 쪽지를 보냈다. 자정에 온실에서 보자는 내용이었다. 당신은 온실에서 기다렸지만 형은 오지 않았다.'
    ]
  ),
  (
    'blackwood', 'brother', 2, '목표',
    array[
      '범인을 찾아낸다.',
      '쪽지를 보낸 사람이 당신이라는 사실을 들키지 않는다.'
    ]
  ),
  (
    'blackwood', 'brother', 3, '개인 단서',
    array[
      '젖은 외투. 온실에 다녀오느라 비에 젖은 외투를 방에 숨겨 두었다.'
    ]
  ),
  (
    'blackwood', 'doctor', 1, '당신은 누구인가',
    array[
      '당신은 이현우의 주치의다. 그가 유언장을 고쳐 병원 지원금을 끊으려 한다는 것을 사건 전날 알았다.',
      '그날 당신은 수면제를 처방했고, 밤에 주방에서 위스키에 그 약을 섞었다. 범인은 당신이다.'
    ]
  ),
  (
    'blackwood', 'doctor', 2, '목표',
    array[
      '범인으로 지목되지 않는다.',
      '유언장 초안의 내용을 알고 있었다는 사실을 들키지 않는다.'
    ]
  ),
  (
    'blackwood', 'doctor', 3, '개인 단서',
    array[
      '처방 기록. 그날 처방한 수면제는 평소의 세 배였다.'
    ]
  ),
  (
    'blackwood', 'tutor', 1, '당신은 누구인가',
    array[
      '당신은 석 달 전 저택에 온 가정교사다. 서재에 드나들 수 있는 몇 안 되는 사람이다.',
      '사건 전날 당신은 서재를 정리하다 유언장 초안을 읽었다. 병원 지원금을 끊는다는 내용이었다. 읽었다는 말은 아무에게도 하지 않았다.'
    ]
  ),
  (
    'blackwood', 'tutor', 2, '목표',
    array[
      '범인을 찾아낸다.',
      '유언장 초안을 몰래 읽은 사실을 들키지 않는다.'
    ]
  ),
  (
    'blackwood', 'tutor', 3, '개인 단서',
    array[
      '책갈피. 유언장 초안 사이에 당신의 책갈피가 끼워져 있다.'
    ]
  ),
  (
    'blackwood', 'gardener', 1, '당신은 누구인가',
    array[
      '당신은 저택의 정원사다. 온실과 뒷문 열쇠를 맡고 있다.',
      '그날 밤 당신은 온실 쪽에 누군가 서 있는 것을 봤다. 얼굴은 보지 못했다. 그때 당신은 주인 몰래 온실 화분을 내다 팔려고 옮기던 중이었다.'
    ]
  ),
  (
    'blackwood', 'gardener', 2, '목표',
    array[
      '범인을 찾아낸다.',
      '화분을 빼돌리던 일을 들키지 않는다.'
    ]
  ),
  (
    'blackwood', 'gardener', 3, '개인 단서',
    array[
      '진흙 묻은 장화. 뒷문 옆에 벗어 둔 장화는 당신 것이다.'
    ]
  );
