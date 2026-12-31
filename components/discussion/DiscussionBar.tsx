'use client';

import { useDiscussion } from '@/hooks/useDiscussion';
import { cn } from '@/utils/cn';
import { formatSeconds } from '@/utils/time';

export interface DiscussionBarProps {
  label: string;
}

const WARN_SECONDS = 10;

/** 토론 화면 맨 위의 단계 이름, 지금 차례, 남은 시간 */
export function DiscussionBar({ label }: DiscussionBarProps) {
  const { discussion, myId, remaining, nameOf } = useDiscussion();
  const { stage, speakerId, lap } = discussion;
  const status = {
    speaking: speakerId === myId ? '내 차례' : `${speakerId && nameOf(speakerId)} 발언`,
    voting: '추가 토론 투표',
    ended: '토론이 끝났어요',
  }[stage];
  return (
    <header className="grid min-h-15 grid-cols-[1fr_auto_1fr] items-center gap-4 bg-surface px-6 py-3">
      <h1 className="text-heading">{label}</h1>
      <p className="flex items-baseline gap-3">
        <span className="text-body text-ink">{status}</span>
        {remaining !== null && (
          <span
            role="timer"
            aria-label="남은 시간"
            className={cn(
              'font-mono text-title tabular-nums',
              remaining <= WARN_SECONDS ? 'text-warning' : 'text-ink',
            )}
          >
            {formatSeconds(remaining)}
          </span>
        )}
      </p>
      <p className="text-right text-body-sm text-ink-muted">
        {lap > 1 && `추가 토론 ${lap - 1}번째`}
      </p>
    </header>
  );
}
