import type { RoomPlayer } from '@/apis/rooms';
import type { RoomResult } from '@/types';

/** 방의 모든 참가자가 범인을 지목했는지 */
export function everyoneVoted(players: Pick<RoomPlayer, 'voted_at'>[]) {
  return players.length > 0 && players.every((p) => p.voted_at !== null);
}

/** 사건 해결 여부. 범인이 혼자서 가장 많은 표를 받아야 한다. 공동 1위는 실패다. */
export function isSolved({ culpritId, votes }: Pick<RoomResult, 'culpritId' | 'votes'>) {
  const culpritVotes = votes[culpritId] ?? 0;
  if (culpritVotes === 0) return false;
  return Object.entries(votes).every(([id, count]) => id === culpritId || count < culpritVotes);
}
