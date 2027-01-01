import { createClient } from '@/lib/supabase/client';
import type { RoomMessage } from '@/types';

export interface RoomChannelHandlers {
  /** 채널에 연결됐을 때. 끊겼다가 다시 연결될 때도 불린다. */
  onConnected: () => void;
  /** 연결이 끊겼을 때. 다시 연결하는 일은 supabase-js가 알아서 한다. */
  onDisconnected: () => void;
  /** 참가자가 들어오거나 나가거나 정보가 바뀌었을 때 */
  onPlayersChanged: () => void;
  /** 새 채팅 메시지가 왔을 때. 내가 보낸 메시지도 온다. */
  onMessage: (message: RoomMessage) => void;
  /** 지금 접속 중인 사용자 id 목록이 바뀌었을 때 */
  onOnlineChanged: (userIds: string[]) => void;
}

// 같은 이름의 채널은 하나만 만들 수 있다. 앞 채널이 다 닫힌 뒤에 새로 연다.
let closing: Promise<unknown> = Promise.resolve();

/** 방 채널을 구독하고, 나를 접속 중으로 표시한다. 구독을 끝내는 함수를 돌려준다. */
export function subscribeRoomChannel(
  { roomId, userId }: { roomId: string; userId: string },
  handlers: RoomChannelHandlers,
) {
  const supabase = createClient();
  let cancelled = false;
  let close: (() => Promise<unknown>) | undefined;

  const open = async () => {
    await closing;
    // private 채널은 로그인 토큰으로 참가자인지 확인한다. 구독하기 전에 토큰을 넣어 둔다.
    await supabase.realtime.setAuth();
    if (cancelled) return;

    const channel = supabase.channel(`room:${roomId}`, {
      config: { private: true, presence: { key: userId } },
    });
    close = () => supabase.removeChannel(channel);

    channel
      .on('broadcast', { event: 'players_changed' }, () => {
        if (!cancelled) handlers.onPlayersChanged();
      })
      .on('broadcast', { event: 'message_created' }, ({ payload }) => {
        if (!cancelled) handlers.onMessage(payload as RoomMessage);
      })
      .on('presence', { event: 'sync' }, () => {
        if (!cancelled) handlers.onOnlineChanged(Object.keys(channel.presenceState()));
      })
      .subscribe((status) => {
        if (cancelled) return;
        if (status === 'SUBSCRIBED') {
          void channel.track({});
          handlers.onConnected();
        } else {
          handlers.onDisconnected();
        }
      });
  };
  void open();

  return () => {
    cancelled = true;
    if (close) closing = close().catch(() => undefined);
  };
}
