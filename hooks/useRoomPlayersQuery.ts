import { useQuery } from '@tanstack/react-query';
import { getRoomPlayers } from '@/apis/rooms';
import { createClient } from '@/lib/supabase/client';

export const roomPlayersQueryKey = (code: string) => ['rooms', code, 'players'] as const;

/** 방 참가자 목록. 첫 데이터는 서버에서 미리 받아 둔다(app/rooms/[code]/page.tsx). */
export function useRoomPlayersQuery(code: string, roomId: string) {
  return useQuery({
    queryKey: roomPlayersQueryKey(code),
    queryFn: () => getRoomPlayers(createClient(), roomId),
  });
}
