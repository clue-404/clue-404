import {
  infiniteQueryOptions,
  useInfiniteQuery,
  type InfiniteData,
  type QueryClient,
} from '@tanstack/react-query';
import type { SupabaseClient } from '@supabase/supabase-js';
import { getRoomMessages, type RoomMessagePage } from '@/apis/messages';
import { createClient } from '@/lib/supabase/client';
import type { Database, RoomMessage } from '@/types';

export const roomMessagesQueryKey = (code: string) => ['rooms', code, 'messages'] as const;

/** 서버의 첫 조회와 브라우저가 같은 설정을 쓴다. */
export const roomMessagesQueryOptions = (
  code: string,
  roomId: string,
  getClient: () => SupabaseClient<Database>,
) =>
  infiniteQueryOptions({
    queryKey: roomMessagesQueryKey(code),
    queryFn: ({ pageParam }) => getRoomMessages(getClient(), { roomId, before: pageParam }),
    initialPageParam: null as number | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });

/** 방 채팅. 첫 데이터는 서버에서 미리 받아 둔다(app/rooms/[code]/page.tsx). */
export function useRoomMessagesQuery(code: string, roomId: string) {
  return useInfiniteQuery(roomMessagesQueryOptions(code, roomId, createClient));
}

/** 새 메시지를 캐시에 넣는다. 내가 보낸 메시지는 응답과 알림으로 두 번 오므로 id로 거른다. */
export function addRoomMessage(queryClient: QueryClient, code: string, message: RoomMessage) {
  const queryKey = roomMessagesQueryKey(code);

  queryClient.setQueryData<InfiniteData<RoomMessagePage, number | null>>(queryKey, (data) => {
    if (!data) return data;
    const [latest, ...older] = data.pages;
    if (latest.messages.some((m) => m.id === message.id)) return data;
    const messages = [message, ...latest.messages].sort((a, b) => b.id - a.id);
    return { ...data, pages: [{ ...latest, messages }, ...older] };
  });

  // 조회 중이면 그 결과가 방금 넣은 메시지를 덮어쓸 수 있다. 다시 받는다.
  if (queryClient.isFetching({ queryKey }) > 0) {
    void queryClient.invalidateQueries({ queryKey });
  }
}
