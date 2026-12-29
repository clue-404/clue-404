export interface ScenarioCharacter {
  id: string;
  name: string;
  role: string;
  /** 대기실에서 보여줄 한 줄 소개. 비밀 설정은 넣지 않는다. */
  intro: string;
  /** 초상화 이미지 경로. 예: /scenarios/blackwood/characters/butler.jpg */
  portrait?: string;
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

/** 방 만들기 화면의 시나리오 목록에 보여줄 요약 */
export interface ScenarioSummary {
  id: string;
  title: string;
  logline: string;
  players: number;
  turns: number;
  minutes: number;
}
