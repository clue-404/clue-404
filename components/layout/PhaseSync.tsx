'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAdvancePhaseMutation } from '@/hooks/useAdvancePhaseMutation';
import { useRoomQuery } from '@/hooks/useRoomQuery';
import type { RoomPhase } from '@/types';
import { roomPhaseHref } from '@/utils/game';

export interface PhaseSyncProps {
  code: string;
  /** 이 화면이 보여주는 단계 */
  phase: RoomPhase;
}

/**
 * 화면을 방의 단계에 맞춘다. 화면마다 하나씩 둔다. 아무것도 그리지 않는다.
 * - 방이 다른 단계로 넘어갔으면 그 단계의 화면으로 옮긴다.
 * - 제한 시간이 끝나면 다음 단계로 넘겨 달라고 서버에 요청한다. 넘길지는 서버가 정한다.
 */
export function PhaseSync({ code, phase }: PhaseSyncProps) {
  const router = useRouter();
  const { data: room } = useRoomQuery(code);
  const { mutate: advance } = useAdvancePhaseMutation();

  const roomPhase = room?.phase as RoomPhase | undefined;
  const endsAt = room?.phase_ends_at ?? null;

  useEffect(() => {
    if (roomPhase && roomPhase !== phase) router.replace(roomPhaseHref(code, roomPhase));
  }, [roomPhase, phase, code, router]);

  useEffect(() => {
    if (phase === 'lobby' || roomPhase !== phase || !endsAt) return;
    // 기기 시계가 조금 빨라도 서버가 거절하고, 다음 확인 때 다시 요청한다.
    const id = window.setTimeout(
      () => advance({ code, from: phase }),
      Math.max(0, Date.parse(endsAt) - Date.now()) + 500,
    );
    return () => window.clearTimeout(id);
  }, [roomPhase, phase, endsAt, code, advance]);

  return null;
}
