'use client';

import { roomErrorMessage } from '@/apis/rooms';
import { Button } from '@/components/common';
import { useAdvancePhaseMutation } from '@/hooks/useAdvancePhaseMutation';
import type { PhaseKey } from '@/types';
import { getPhase } from '@/utils/game';

export interface NextPhaseButtonProps {
  code: string;
  /** 이 화면이 보여주는 단계 */
  phase: PhaseKey;
  variant?: 'primary' | 'ghost';
}

/** 방장이 다음 단계로 넘기는 버튼. 모든 참가자의 화면이 함께 넘어간다. */
export function NextPhaseButton({ code, phase, variant = 'primary' }: NextPhaseButtonProps) {
  const advance = useAdvancePhaseMutation();
  const { next } = getPhase(phase);
  if (!next) return null;

  return (
    <div className="flex items-center gap-2">
      {advance.isError && (
        <p role="alert" className="text-caption text-accent-text">
          {roomErrorMessage(advance.error)}
        </p>
      )}
      <Button
        size="sm"
        variant={variant}
        disabled={advance.isPending}
        onClick={() => advance.mutate({ code, from: phase })}
      >
        다음: {next.label}
      </Button>
    </div>
  );
}
