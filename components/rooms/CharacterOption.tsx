import { Portrait, Stamp } from '@/components/common';
import type { ScenarioCharacter } from '@/types';
import { cn } from '@/utils/cn';

export interface CharacterOptionProps {
  character: ScenarioCharacter;
  /** 서류 번호로 보여줄 순서 (1부터) */
  number: number;
  /** 이 인물을 고른 다른 참가자의 닉네임 */
  takenBy?: string;
  selected: boolean;
  onOpen: () => void;
}

/** 사건 파일에 붙은 신상 카드. 누르면 인물 상세가 열린다. */
export function CharacterOption({
  character,
  number,
  takenBy,
  selected,
  onOpen,
}: CharacterOptionProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-pressed={selected}
      className={cn(
        'group relative flex w-full flex-col gap-3 rounded-md border bg-surface-raised p-3 pt-5 text-left transition-colors duration-150',
        selected ? 'border-accent' : 'border-line hover:border-line-strong',
      )}
    >
      {/* 서류 클립 */}
      <span
        aria-hidden
        className="absolute -top-2 left-6 h-5 w-3 rounded-sm border-2 border-line-strong bg-bg"
      />
      <span className="flex items-center justify-between px-1">
        <span className="font-mono text-label tracking-widest text-ink-muted">
          No.{String(number).padStart(2, '0')}
        </span>
      </span>
      <span className="relative block">
        <Portrait
          name={character.name}
          src={character.portrait}
          className={cn('rounded-sm border border-line', takenBy && 'opacity-40')}
        />
        {(selected || takenBy) && (
          <span className="absolute right-2 bottom-3">
            {selected ? <Stamp>내 인물</Stamp> : <Stamp tone="neutral">{takenBy}</Stamp>}
          </span>
        )}
      </span>
      <span className="flex flex-col border-t border-dashed border-line-strong px-1 pt-2">
        <span className="text-body-sm font-medium text-ink">{character.name}</span>
        <span className="text-caption text-ink-muted">{character.role}</span>
      </span>
    </button>
  );
}
