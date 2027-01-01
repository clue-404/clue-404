'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { roomErrorMessage } from '@/apis/rooms';
import { Button, Modal } from '@/components/common';
import { useLeaveRoomMutation } from '@/hooks/useLeaveRoomMutation';
import { useRoomPlayersQuery } from '@/hooks/useRoomPlayersQuery';

export interface LeaveRoomButtonProps {
  code: string;
  roomId: string;
  myId: string;
}

/** 확인을 받은 뒤 방에서 나가고 로비로 돌아간다. */
export function LeaveRoomButton({ code, roomId, myId }: LeaveRoomButtonProps) {
  const router = useRouter();
  const leaveRoom = useLeaveRoomMutation();
  const { data: players = [] } = useRoomPlayersQuery(code, roomId);
  const isHost = players.some((p) => p.user_id === myId && p.is_host);
  const [open, setOpen] = useState(false);

  const close = () => {
    if (leaveRoom.isPending) return;
    leaveRoom.reset();
    setOpen(false);
  };

  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
        ← 나가기
      </Button>
      {open && (
        <Modal title="방에서 나갈까요?" onClose={close}>
          <p className="text-body-sm text-ink-muted">
            {isHost
              ? '방장이 나가면 가장 먼저 들어온 참가자가 방장이 돼요.'
              : '나가도 같은 코드로 다시 들어올 수 있어요.'}
          </p>
          {leaveRoom.isError && (
            <p role="alert" className="text-body-sm text-accent-text">
              {roomErrorMessage(leaveRoom.error)}
            </p>
          )}
          <div className="flex gap-3">
            <Button className="flex-1" onClick={close}>
              취소
            </Button>
            <Button
              variant="primary"
              className="flex-1"
              disabled={leaveRoom.isPending}
              onClick={() => leaveRoom.mutate({ code }, { onSuccess: () => router.push('/') })}
            >
              나가기
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
