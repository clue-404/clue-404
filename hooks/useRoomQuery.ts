import { useQuery } from '@tanstack/react-query';
import { getRoom } from '@/apis/rooms';
import { createClient } from '@/lib/supabase/client';

export const roomQueryKey = (code: string) => ['rooms', code, 'room'] as const;

/** 방의 단계가 바뀌었는지 확인하는 간격(ms) */
// TODO: 방 채널의 room_changed 알림을 듣게 되면 폴링을 없앤다.
const ROOM_INTERVAL = 2000;

/** 방 정보(상태, 지금 단계, 단계가 끝나는 시각). 다른 사람이 단계를 넘기면 따라간다. */
export function useRoomQuery(code: string) {
  return useQuery({
    queryKey: roomQueryKey(code),
    queryFn: () => getRoom(createClient(), code),
    refetchInterval: ROOM_INTERVAL,
  });
}
