/** 서버 연동 전까지 쓰는 대기실 목업 데이터 */

export interface ScenarioCharacter {
  id: string;
  name: string;
  role: string;
  /** 대기실에서 보여줄 한 줄 소개. 비밀 설정은 넣지 않는다. */
  intro: string;
}

export interface Scenario {
  title: string;
  synopsis: string;
  players: number;
  turns: number;
  minutes: number;
  rooms: string[];
  characters: ScenarioCharacter[];
  tokensPerTurn: number;
  cardCost: { normal: number; important: number };
}

export interface LobbyParticipant {
  id: string;
  nickname: string;
  characterId: string | null;
  ready: boolean;
  isHost: boolean;
}

export const mockScenario: Scenario = {
  title: '블랙우드 저택 살인 사건',
  synopsis:
    '폭우로 길이 끊긴 밤, 저택의 주인 이현우가 서재에서 숨진 채 발견됐다. 저택에 남은 다섯 사람 중 한 명이 범인이다.',
  players: 5,
  turns: 3,
  minutes: 90,
  rooms: ['주방', '거실', '서재'],
  characters: [
    {
      id: 'butler',
      name: '한서진',
      role: '저택의 집사',
      intro: '30년째 저택을 지켜 온 사람. 열쇠 꾸러미를 늘 지니고 있다.',
    },
    {
      id: 'brother',
      name: '윤태오',
      role: '피해자의 동생',
      intro: '유산 문제로 형과 크게 다툰 지 일주일이 지났다.',
    },
    {
      id: 'doctor',
      name: '강도윤',
      role: '주치의',
      intro: '그날 밤 피해자에게 수면제를 처방했다.',
    },
    {
      id: 'tutor',
      name: '정하린',
      role: '가정교사',
      intro: '저택에 온 지 석 달. 서재 출입이 허락된 몇 안 되는 사람이다.',
    },
    {
      id: 'gardener',
      name: '오민재',
      role: '정원사',
      intro: '정전 직전 온실 쪽에서 누군가를 봤다고 한다.',
    },
  ],
  tokensPerTurn: 3,
  cardCost: { normal: 1, important: 2 },
};

export const MY_ID = 'p-kiwon';

export const mockParticipants: LobbyParticipant[] = [
  { id: MY_ID, nickname: 'kiwon', characterId: null, ready: false, isHost: true },
  { id: 'p-mina', nickname: 'mina', characterId: 'brother', ready: true, isHost: false },
  { id: 'p-jun', nickname: 'jun', characterId: 'doctor', ready: true, isHost: false },
  { id: 'p-soo', nickname: 'soo', characterId: 'tutor', ready: true, isHost: false },
  { id: 'p-hyun', nickname: 'hyun', characterId: 'gardener', ready: true, isHost: false },
];
