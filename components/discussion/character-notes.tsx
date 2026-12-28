'use client';

import { useState } from 'react';
import { cn } from '@/lib/cn';
import type { ScenarioCharacter } from '@/lib/mock/lobby';

/** 인물마다 메모를 남기는 인물 정리 노트. 서버 연동 전에는 새로고침하면 사라진다. */
export function CharacterNotes({ characters }: { characters: ScenarioCharacter[] }) {
  const [activeId, setActiveId] = useState(characters[0]?.id);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const active = characters.find((c) => c.id === activeId);

  return (
    <div className="flex flex-col gap-3">
      <div role="tablist" aria-label="인물" className="flex flex-wrap gap-1.5">
        {characters.map((c) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={c.id === activeId}
            onClick={() => setActiveId(c.id)}
            className={cn(
              'h-8 rounded-md border px-3 text-caption transition-colors duration-150',
              c.id === activeId
                ? 'border-accent text-ink'
                : 'border-line text-ink-muted hover:border-line-strong',
            )}
          >
            {c.name}
          </button>
        ))}
      </div>
      {active && (
        <textarea
          aria-label={`${active.name} 메모`}
          placeholder={`${active.name}에 대해 알아낸 것, 의심스러운 점`}
          value={notes[active.id] ?? ''}
          onChange={(e) => setNotes((n) => ({ ...n, [active.id]: e.target.value }))}
          className="min-h-40 resize-y rounded-md border border-line-strong bg-surface p-4 text-body-sm text-ink placeholder:text-ink-muted"
        />
      )}
    </div>
  );
}
