import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { subscribeRoomChannel } from '@/apis/roomChannel';
import { addRoomMessage, roomMessagesQueryKey } from '@/hooks/useRoomMessagesQuery';
import { roomPlayersQueryKey } from '@/hooks/useRoomPlayersQuery';

/**
 * 방의 실시간 상태를 구독한다. 한 화면에서 한 번만 부른다.
 * 참가자가 바뀌면 참가자 목록 쿼리를 다시 받고, 새 메시지는 채팅 쿼리에 넣는다.
 */
export function useRoomState({
  code,
  roomId,
  myId,
}: {
  code: string;
  roomId: string;
  myId: string;
}) {
  const queryClient = useQueryClient();
  // 내 연결이 끊겨 있으면 남의 접속 여부를 알 수 없다. 그동안은 null이다.
  const [onlineIds, setOnlineIds] = useState<ReadonlySet<string> | null>(null);

  useEffect(() => {
    const refetchPlayers = () =>
      queryClient.invalidateQueries({ queryKey: roomPlayersQueryKey(code) });

    const unsubscribe = subscribeRoomChannel(
      { roomId, userId: myId },
      {
        // 연결되기 전이나 끊긴 동안 놓친 변경을 채운다.
        onConnected: () => {
          void refetchPlayers();
          void queryClient.invalidateQueries({ queryKey: roomMessagesQueryKey(code) });
        },
        onDisconnected: () => setOnlineIds(null),
        onPlayersChanged: refetchPlayers,
        onMessage: (message) => addRoomMessage(queryClient, code, message),
        onOnlineChanged: (userIds) => setOnlineIds(new Set(userIds)),
      },
    );

    return () => {
      unsubscribe();
      setOnlineIds(null);
    };
  }, [queryClient, code, roomId, myId]);

  return { onlineIds };
}
