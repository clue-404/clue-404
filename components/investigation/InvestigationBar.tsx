import { ClockIcon, SearchIcon, TokenIcon } from '@/components/investigation/icons';
import { cn } from '@/utils/cn';
import { formatSeconds } from '@/utils/time';

export interface InvestigationBarProps {
  label: string;
  /** 남은 시간(초). 아직 모르면 null */
  remaining: number | null;
  tokens: number;
}

const WARN_SECONDS = 60;

/** 조사 화면 맨 위의 단계 이름, 남은 시간, 토큰 */
export function InvestigationBar({ label, remaining, tokens }: InvestigationBarProps) {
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
        토큰 <span className="font-mono text-heading">{tokens}</span>
      </p>
    </header>
  );
}
