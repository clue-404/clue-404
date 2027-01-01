import type { RoomResult } from '@/types';

/** 사건 해결 여부. 범인이 혼자서 가장 많은 표를 받아야 한다. 공동 1위는 실패다. */
export function isSolved({ culpritId, votes }: Pick<RoomResult, 'culpritId' | 'votes'>) {
  const culpritVotes = votes[culpritId] ?? 0;
  if (culpritVotes === 0) return false;
  return Object.entries(votes).every(([id, count]) => id === culpritId || count < culpritVotes);
}
