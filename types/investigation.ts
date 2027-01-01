import type { Round } from './game';

/** 내용까지 볼 수 있는 단서 */
export interface Clue {
  id: string;
  title: string;
  body: string;
  imagePath: string | null;
}

/** 방에 놓인 토큰 단서. 뽑기 전에는 제목과 내용을 알 수 없다. */
export interface TokenClue {
  id: string;
  cost: number;
  taken: boolean;
}

export interface InvestigationPlace {
  id: string;
  name: string;
  isHall: boolean;
  /** 장소에 들어갔을 때 보이는 그림. 없으면 기본 그림을 보여준다. */
  imagePath: string | null;
  /** 도면에서의 위치와 크기. 도면 전체가 100 x 100이다. */
  plan: { x: number; y: number; width: number; height: number };
  /** 문이 잠겨 있으면 풀리는 시각 */
  lockedUntil: string | null;
  /** 문이 풀린 지 얼마 안 됐으면 다시 잠글 수 있는 시각 */
  lockableAt: string | null;
}

export interface InvestigationPerson {
  userId: string;
  nickname: string;
  /** 거래 중이면 상대의 사용자 id. "~와 거래 중" 말풍선에 쓴다. */
  tradingWith: string | null;
}

/** 거래에서 한쪽이 내놓는 것 */
export interface TradeOffer {
  clueIds: string[];
  tokens: number;
}

/** 답을 기다리는 거래. give는 제안한 사람이 줄 것, take는 받을 것이다. */
export interface Trade {
  id: string;
  fromUserId: string;
  toUserId: string;
  giveClues: Pick<Clue, 'id' | 'title'>[];
  giveTokens: number;
  takeClues: Pick<Clue, 'id' | 'title'>[];
  takeTokens: number;
}

/** 기다리던 거래가 끝난 모습. cancelled는 상대가 거두거나 떠난 것, expired는 시간이 끝난 것이다. */
export interface TradeResult {
  result: 'accepted' | 'rejected' | 'cancelled' | 'expired';
  partnerId: string;
}

/** 나에게 보이는 조사 화면 전체 */
export interface Investigation {
  round: Round;
  endsAt: string;
  /** 이 상태를 읽은 서버 시각 */
  now: string;
  tokens: number;
  /** 지금 내가 있는 장소 */
  placeId: string;
  /** 도면 그림. 없으면 네모난 방으로 보여준다. */
  planImagePath: string | null;
  places: InvestigationPlace[];
  /** 나를 포함해 같은 장소에 있는 사람 */
  people: InvestigationPerson[];
  sharedClues: Clue[];
  tokenClues: TokenClue[];
  /** 이번 조사에서 이 장소의 카드를 더 뽑을 수 있는 수 */
  drawsLeft: number;
  /** 내가 가진 카드. isShared면 누구나 가질 수 있는 공용 단서라 거래하지 않는다. */
  myClues: (Clue & { isShared: boolean })[];
  /** 이번 조사에서 다른 사람이 나에게 보여준 카드. tradable이 false면 그 사람이 이미 넘긴 카드다. */
  shownToMe: (Clue & { shownBy: string; tradable: boolean })[];
  trade: Trade | null;
  tradeResult: TradeResult | null;
}
