import type { RoomPlayer } from '@/apis/rooms';

/** 방의 모든 참가자가 범인을 지목했는지 */
export function everyoneVoted(players: Pick<RoomPlayer, 'voted_at'>[]) {
  return players.length > 0 && players.every((p) => p.voted_at !== null);
}
