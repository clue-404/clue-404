'use client';

import type { ReactNode } from 'react';
import {
  InvestigationContext,
  useInvestigationState,
  type InvestigationRoom,
} from '@/hooks/useInvestigation';
import type { Round } from '@/types';
import { getPhase } from '@/utils/game';

export interface InvestigationProviderProps extends InvestigationRoom {
  round: Round;
  children: ReactNode;
}

/** 조사 상태를 안쪽 조각들에 나눠 준다. 이 차수의 조사가 열려 있지 않으면 안내만 보여준다. */
export function InvestigationProvider({ round, children, ...room }: InvestigationProviderProps) {
  const state = useInvestigationState(room);
  if (state?.game.round !== round) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-2 px-6">
        <h1 className="text-title">{getPhase(`investigation-${round}`).phase.label}</h1>
        <p className="text-body text-ink-muted">
          {state && state.game.round > round
            ? '이미 끝난 조사예요.'
            : '아직 시작하지 않았어요. 시작하면 바로 열려요.'}
        </p>
      </main>
    );
  }
  return <InvestigationContext value={state}>{children}</InvestigationContext>;
}
