'use client';

import { ClockIcon, SearchIcon, TokenIcon } from '@/components/investigation/icons';
import { useInvestigation } from '@/hooks/useInvestigation';
import { cn } from '@/utils/cn';
import { formatSeconds } from '@/utils/time';

export interface InvestigationBarProps {
  label: string;
}

const WARN_SECONDS = 60;

/** 조사 화면 맨 위의 단계 이름, 남은 시간, 토큰 */
export function InvestigationBar({ label }: InvestigationBarProps) {
  const { remaining, game } = useInvestigation();
  return (
    <header className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 bg-surface px-6 py-3">
      <h1 className="flex items-center gap-2 text-heading">
        <SearchIcon />
        {label}
      </h1>
      <p
        role="timer"
        aria-label="남은 시간"
        className={cn(
          'flex items-center gap-2 font-mono text-title tabular-nums',
          remaining !== null && remaining <= WARN_SECONDS ? 'text-warning' : 'text-ink',
        )}
      >
        <ClockIcon />
        {remaining === null ? '--:--' : formatSeconds(remaining)}
      </p>
      <p className="flex items-center justify-end gap-2 text-body text-ink">
        <TokenIcon />
        토큰 <span className="font-mono text-heading">{game.tokens}</span>
      </p>
    </header>
  );
}
