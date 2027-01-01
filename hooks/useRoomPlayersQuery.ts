import { useQuery } from '@tanstack/react-query';
import { getRoomPlayers } from '@/apis/rooms';
import { createClient } from '@/lib/supabase/client';

export const roomPlayersQueryKey = (code: string) => ['rooms', code, 'players'] as const;

export interface RoomPlayersQueryOptions {
  /** 이 간격(ms)마다 다시 받는다. 다른 참가자의 변화를 새로고침 없이 봐야 하는 화면에서 쓴다. */
  refetchInterval?: number;
}

/** 방 참가자 목록. 첫 데이터는 서버에서 미리 받아 둔다(app/rooms/[code]/page.tsx). */
export function useRoomPlayersQuery(
  code: string,
  roomId: string,
  { refetchInterval }: RoomPlayersQueryOptions = {},
) {
  return useQuery({
    queryKey: roomPlayersQueryKey(code),
    queryFn: () => getRoomPlayers(createClient(), roomId),
    refetchInterval,
  });
}
