import { cn } from '@/lib/cn';
import type { ScenarioSummary } from '@/lib/mock/scenarios';

export interface ScenarioOptionProps {
  scenario: ScenarioSummary;
  selected: boolean;
  onSelect: () => void;
}

export function ScenarioOption({ scenario, selected, onSelect }: ScenarioOptionProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        'flex w-full flex-col gap-2 rounded-lg border bg-surface p-5 text-left transition-colors duration-150',
        selected ? 'border-accent' : 'border-line hover:border-line-strong',
      )}
    >
      <span className="flex items-start justify-between gap-4">
        <span className="text-heading text-ink">{scenario.title}</span>
        <span
          aria-hidden
          className={cn(
            'mt-1.5 size-4 shrink-0 rounded-full border',
            selected ? 'border-[5px] border-accent' : 'border-line-strong',
          )}
        />
      </span>
      <span className="text-body-sm text-ink-muted">{scenario.logline}</span>
      <span className="text-caption text-ink-muted">
        {scenario.players}인 · {scenario.turns}턴과 최종 투표 · 약 {scenario.minutes}분
      </span>
    </button>
  );
}
