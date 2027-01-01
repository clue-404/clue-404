'use client';

import type { ReactNode } from 'react';
import { DiscussionContext, useDiscussionState, type DiscussionRoom } from '@/hooks/useDiscussion';
import { useStayInDiscussion } from '@/hooks/useStayInDiscussion';
import type { Round } from '@/types';
import { getPhase } from '@/utils/game';

export interface DiscussionProviderProps extends DiscussionRoom {
  round: Round;
  children: ReactNode;
}

/** 토론 상태를 안쪽 조각들에 나눠 준다. 이 차수의 토론이 열려 있지 않으면 안내만 보여준다. */
export function DiscussionProvider({ round, children, ...room }: DiscussionProviderProps) {
  const state = useDiscussionState(room);
  useStayInDiscussion(room.code);
  if (state?.discussion.round !== round) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-2 px-6">
        <h1 className="text-title">{getPhase(`discussion-${round}`).phase.label}</h1>
        <p className="text-body text-ink-muted">
          {state && state.discussion.round > round
            ? '이미 끝난 토론이에요.'
            : '아직 시작하지 않았어요. 시작하면 바로 열려요.'}
        </p>
      </main>
    );
  }
  return <DiscussionContext value={state}>{children}</DiscussionContext>;
}
