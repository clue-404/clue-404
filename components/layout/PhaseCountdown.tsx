'use client';

import { PhaseTimer } from '@/components/common';
import { useRemainingSeconds } from '@/hooks/useRemainingSeconds';
import { useRoomQuery } from '@/hooks/useRoomQuery';

export interface PhaseCountdownProps {
  code: string;
  /** 단계 전체 시간(초). 진행 막대에 쓴다. */
  total: number;
}

/** 지금 단계의 남은 시간. 서버가 정한 끝나는 시각까지 센다. */
export function PhaseCountdown({ code, total }: PhaseCountdownProps) {
  const { data: room } = useRoomQuery(code);
  const remaining = useRemainingSeconds(room?.phase_ends_at ?? null, 0);
  if (remaining === null) return null;
  return <PhaseTimer phase="남은 시간" remaining={remaining} total={total} />;
}
