import { cn } from '@/utils/cn';

export interface InvestigationBarProps {
  label: string;
  /** 남은 시간(초). 아직 모르면 null */
  remaining: number | null;
  tokens: number;
}

const WARN_SECONDS = 60;

export function formatSeconds(seconds: number) {
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

/** 조사 화면 맨 위의 단계 이름, 남은 시간, 토큰 */
export function InvestigationBar({ label, remaining, tokens }: InvestigationBarProps) {
  return (
    <header className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 bg-surface px-6 py-3">
      <h1 className="text-heading">{label}</h1>
      <p
        role="timer"
        aria-label="남은 시간"
        className={cn(
          'font-mono text-title tabular-nums',
          remaining !== null && remaining <= WARN_SECONDS ? 'text-warning' : 'text-ink',
        )}
      >
        {remaining === null ? '--:--' : formatSeconds(remaining)}
      </p>
      <p className="text-right text-body text-ink">
        토큰 <span className="font-mono text-heading">{tokens}</span>
      </p>
    </header>
  );
}
