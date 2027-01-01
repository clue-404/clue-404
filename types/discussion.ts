import type { Round } from './game';

export interface Discussion {
  round: Round;
  /** 몇 바퀴째인지. 추가 토론이 통과될 때마다 는다. */
  lap: number;
  /** speaking: 차례대로 발언, voting: 추가 토론 투표, ended: 끝 */
  stage: 'speaking' | 'voting' | 'ended';
  /** 발언하는 순서 */
  speakerIds: string[];
  speakerId: string | null;
  nextSpeakerId: string | null;
  /** 지금 차례나 투표가 끝나는 시각 */
  endsAt: string | null;
  /** 이 상태를 읽은 서버 시각 */
  now: string;
  agreeCount: number;
  disagreeCount: number;
  /** 추가 토론에 필요한 찬성 수 */
  neededCount: number;
  myVote: boolean | null;
  /** 발언자의 접속이 끊겼을 때 차례를 건너뛰는 투표. 접속해 있으면 null */
  skipVote: { agreeCount: number; neededCount: number; agreed: boolean } | null;
}

export interface DashboardClue {
  id: string;
  title: string;
  body: string;
  imagePath: string | null;
}

/** 대시보드에 올린 카드나 메모. clue와 note 중 하나만 있다. */
export interface DashboardItem {
  id: string;
  /** 왼쪽 위 끝이 0, 오른쪽 아래 끝이 100이다. 100이면 카드의 끝이 대시보드 끝에 닿는다. */
  x: number;
  y: number;
  isPublic: boolean;
  note: string | null;
  clue: DashboardClue | null;
}

export type DashboardItemChanges = Partial<Pick<DashboardItem, 'x' | 'y' | 'isPublic'>> & {
  note?: string;
};

export interface DashboardLink {
  fromId: string;
  toId: string;
}

export interface Dashboard {
  items: DashboardItem[];
  links: DashboardLink[];
  /** 아직 올리지 않은 내 카드. 남의 대시보드에서는 null */
  unplacedClues: DashboardClue[] | null;
}
