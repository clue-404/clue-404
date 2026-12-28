'use client';

import { useRouter } from 'next/navigation';
import { roomErrorMessage } from '@/apis/rooms';
import { Button } from '@/components/common';
import { useCreateRoomMutation } from '@/hooks/useCreateRoomMutation';

/** 이 시나리오로 방을 만들고 그 방으로 이동한다. 닉네임은 방에서 받는다. */
export function CreateRoomButton({ scenarioId }: { scenarioId: string }) {
  const router = useRouter();
  const createRoom = useCreateRoomMutation();

  return (
    <div className="flex flex-col gap-2">
      <Button
        variant="primary"
        disabled={createRoom.isPending}
        onClick={() =>
          createRoom.mutate({ scenarioId }, { onSuccess: (code) => router.push(`/rooms/${code}`) })
        }
      >
        방 만들기
      </Button>
      {createRoom.isError && (
        <p role="alert" className="text-body-sm text-accent-text">
          {roomErrorMessage(createRoom.error)}
        </p>
      )}
    </div>
  );
}
