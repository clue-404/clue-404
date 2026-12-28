/** 게임 진행 순서. 서버 연동 전에는 이 순서대로 페이지를 이동한다. */

export type PhaseKey =
  | 'story'
  | 'briefing'
  | 'investigation-1'
  | 'discussion-1'
  | 'investigation-2'
  | 'discussion-2'
  | 'vote'
  | 'result';

export interface Phase {
  key: PhaseKey;
  label: string;
  /** 방 코드 뒤에 붙는 경로 */
  path: string;
  /** 제한 시간(초). 없으면 타이머를 보여주지 않는다. */
  seconds?: number;
}

export const ROUNDS = [1, 2] as const;
export type Round = (typeof ROUNDS)[number];

export function parseRound(value: string): Round | null {
  const n = Number(value);
  return ROUNDS.includes(n as Round) ? (n as Round) : null;
}

export const PHASES: Phase[] = [
  { key: 'story', label: '사건 개요', path: 'story' },
  { key: 'briefing', label: '개인 단서 확인', path: 'briefing', seconds: 5 * 60 },
  { key: 'investigation-1', label: '1차 조사', path: 'investigation/1', seconds: 10 * 60 },
  { key: 'discussion-1', label: '1차 토론', path: 'discussion/1', seconds: 15 * 60 },
  { key: 'investigation-2', label: '2차 조사', path: 'investigation/2', seconds: 10 * 60 },
  { key: 'discussion-2', label: '2차 토론', path: 'discussion/2', seconds: 15 * 60 },
  { key: 'vote', label: '범인 지목', path: 'vote', seconds: 3 * 60 },
  { key: 'result', label: '진상 공개', path: 'result' },
];

export function phaseHref(code: string, phase: Phase) {
  return `/rooms/${code}/${phase.path}`;
}

export function getPhase(key: PhaseKey) {
  const index = PHASES.findIndex((p) => p.key === key);
  return { phase: PHASES[index], index, next: PHASES[index + 1] };
}
