import { cn } from '@/lib/cn';
import type { ScenarioCharacter } from '@/lib/mock/lobby';
import { Badge } from '@/components/common';

export interface CharacterOptionProps {
  character: ScenarioCharacter;
  /** 이 인물을 고른 다른 참가자의 닉네임 */
  takenBy?: string;
  selected: boolean;
  disabled?: boolean;
  onSelect: () => void;
}

export function CharacterOption({
  character,
  takenBy,
  selected,
  disabled = false,
  onSelect,
}: CharacterOptionProps) {
  const unavailable = Boolean(takenBy) || disabled;
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={unavailable}
      aria-pressed={selected}
      className={cn(
        'flex w-full flex-col gap-3 rounded-lg border bg-surface p-5 text-left transition-colors duration-150',
        selected ? 'border-accent' : 'border-line',
        !selected && !unavailable && 'hover:border-line-strong',
        unavailable && !selected && 'cursor-not-allowed',
      )}
    >
      <div className="flex items-start gap-4">
        <span
          aria-hidden
          className="flex size-11 shrink-0 items-center justify-center rounded-md bg-surface-raised text-heading text-ink"
        >
          {character.name.slice(0, 1)}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-body-sm font-medium text-ink">{character.name}</span>
          <span className="text-caption text-ink-muted">{character.role}</span>
        </span>
        {selected ? (
          <Badge tone="accent" dot>
            내 인물
          </Badge>
        ) : takenBy ? (
          <Badge>{takenBy}</Badge>
        ) : null}
      </div>
      <p className="text-body-sm text-ink-muted">{character.intro}</p>
    </button>
  );
}
