export type PhaseKey =
  | 'story'
  | 'briefing'
  | 'investigation-1'
  | 'discussion-1'
  | 'investigation-2'
  | 'discussion-2'
  | 'vote'
  | 'result';

/** 방이 있는 단계. 게임을 시작하기 전에는 대기실(lobby)이다. */
export type RoomPhase = PhaseKey | 'lobby';

export interface Phase {
  key: PhaseKey;
  label: string;
  /** 방 코드 뒤에 붙는 경로 */
  path: string;
  /** 제한 시간(초). 없으면 타이머를 보여주지 않는다. */
  seconds?: number;
}

/** 조사·토론 라운드 번호 */
export type Round = 1 | 2;

export interface GameCard {
  id: string;
  code: string;
  title: string;
  body: string;
  /** 가져갈 때 드는 토큰 */
  cost: number;
  important: boolean;
}

export interface GameRoom {
  id: string;
  name: string;
  kind: 'private' | 'shared';
}

export interface RoundInfo {
  /** 모두에게 보이는 이번 턴 스토리 */
  story: string;
  /** 나에게만 온 스토리 */
  privateStory?: string;
  openRoomIds: string[];
  /** 방별로 놓인 카드 */
  cards: Record<string, GameCard[]>;
}

/** 진상 공개에 보여줄 내용. 방의 모두가 범인을 지목한 뒤에만 받을 수 있다. */
export interface RoomResult {
  culpritId: string;
  /** 사건의 진상. 문단마다 한 칸 */
  truth: string[];
  /** 인물 id별 득표수. 한 표도 못 받은 인물은 들어 있지 않다. */
  votes: Record<string, number>;
}
