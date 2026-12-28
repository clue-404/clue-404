import type { Phase, Round } from '@/types';

export const ROUNDS: readonly Round[] = [1, 2];

/** 턴마다 받는 토큰. 남은 토큰은 다음 턴으로 넘어가지 않는다. */
export const TOKENS_PER_ROUND = 3;

/** 게임 진행 순서. 서버 연동 전에는 이 순서대로 페이지를 이동한다. */
export const PHASES: readonly Phase[] = [
  { key: 'story', label: '사건 개요', path: 'story' },
  { key: 'briefing', label: '개인 단서 확인', path: 'briefing', seconds: 5 * 60 },
  { key: 'investigation-1', label: '1차 조사', path: 'investigation/1', seconds: 10 * 60 },
  { key: 'discussion-1', label: '1차 토론', path: 'discussion/1', seconds: 15 * 60 },
  { key: 'investigation-2', label: '2차 조사', path: 'investigation/2', seconds: 10 * 60 },
  { key: 'discussion-2', label: '2차 토론', path: 'discussion/2', seconds: 15 * 60 },
  { key: 'vote', label: '범인 지목', path: 'vote', seconds: 3 * 60 },
  { key: 'result', label: '진상 공개', path: 'result' },
];
