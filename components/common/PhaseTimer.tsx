import { cn } from '@/utils/cn';

export interface PhaseTimerProps {
  /** 지금 단계 이름. 예: '자유 토론' */
  phase: string;
  /** 남은 시간(초) */
  remaining: number;
  /** 단계 전체 시간(초). 진행 막대에 쓴다. */
  total: number;
  /** 이 시간(초) 이하가 되면 경고 색으로 바뀐다. 기본 60초 */
  warnAt?: number;
  className?: string;
}

function format(seconds: number) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

/** 시간 계산은 부모가 하고, 이 컴포넌트는 남은 시간을 보여주기만 한다. */
export function PhaseTimer({ phase, remaining, total, warnAt = 60, className }: PhaseTimerProps) {
  const warn = remaining <= warnAt;
  const ratio = total > 0 ? Math.min(1, Math.max(0, remaining / total)) : 0;
  return (
    <div
      role="timer"
      aria-label={`${phase} 남은 시간 ${format(remaining)}`}
      className={cn('flex flex-col gap-2', className)}
    >
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-caption text-ink-muted">{phase}</span>
        <span
          className={cn('font-mono text-timer tabular-nums', warn ? 'text-warning' : 'text-ink')}
        >
          {format(remaining)}
        </span>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-surface-raised">
        <div
          className={cn('h-full rounded-full', warn ? 'bg-warning' : 'bg-accent')}
          style={{ width: `${ratio * 100}%` }}
        />
      </div>
    </div>
  );
}
