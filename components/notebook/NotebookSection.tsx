'use client';

import { Fragment, useState, type FormEvent } from 'react';
import { Portrait } from '@/components/common';
import { NoteLine } from '@/components/notebook/NoteLine';
import type { PlayerNote } from '@/types';
import { getPhase } from '@/utils/game';

export interface NotebookSectionProps {
  name: string;
  /** false면 '기타' 칸 */
  isPerson: boolean;
  notes: PlayerNote[];
  onAdd: (body: string) => Promise<void>;
  onUpdate: (id: string, changes: Partial<Pick<PlayerNote, 'body' | 'isSuspicious'>>) => void;
  onRemove: (id: string) => void;
  onPlace?: (body: string) => void;
}

export const NOTE_MAX_LENGTH = 200;

/** 수첩에서 한 사람의 칸. 접으면 의심이 남아 있는지만 보인다. */
export function NotebookSection({
  name,
  isPerson,
  notes,
  onAdd,
  onUpdate,
  onRemove,
  onPlace,
}: NotebookSectionProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  // 입력칸이 위에 있으니 방금 적은 줄이 바로 아래에 보이게 한다.
  const newestFirst = notes.toReversed();
  const hasSuspicion = notes.some((n) => n.isSuspicious);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const body = draft.trim();
    if (!body) return;
    // 바로 다음 줄을 적을 수 있게 먼저 비우고, 저장하지 못하면 되돌려 놓는다.
    setDraft('');
    await onAdd(body).catch(() => setDraft((d) => d || body));
  };

  return (
    <section aria-label={`${name} 메모`} className="rounded-md bg-bg">
      <div className="sticky top-0 z-10 rounded-md bg-bg has-[form]:bg-surface-raised">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="flex min-h-12 w-full items-center gap-2.5 rounded-md px-3 py-2 text-left hover:bg-surface-raised"
        >
          {isPerson ? (
            <Portrait name={name} shape="avatar" className="bg-portrait! text-on-paper!" />
          ) : (
            <span
              aria-hidden
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-card-back text-ink"
            >
              <svg viewBox="0 0 24 24" className="size-5" fill="currentColor">
                <circle cx="5" cy="12" r="2" />
                <circle cx="12" cy="12" r="2" />
                <circle cx="19" cy="12" r="2" />
              </svg>
            </span>
          )}
          <span className="min-w-0 flex-1 text-body font-medium [overflow-wrap:anywhere]">
            {name}
          </span>
          {hasSuspicion && (
            <span className="rounded-sm bg-accent-soft px-2 py-1 text-caption text-accent-text">
              의심
            </span>
          )}
          <svg
            aria-hidden
            viewBox="0 0 16 16"
            className={open ? 'size-4 rotate-180 text-ink' : 'size-4 text-ink-muted'}
          >
            <path d="m3 6 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </button>
        {open && (
          <form onSubmit={submit} className="relative px-2 pb-2">
            <input
              aria-label={`${name} 새 메모`}
              value={draft}
              maxLength={NOTE_MAX_LENGTH}
              autoComplete="off"
              placeholder={isPerson ? '기억할 말이나 행동' : '사건, 시간, 장소'}
              onChange={(e) => setDraft(e.target.value)}
              className="h-11 w-full rounded-md bg-paper pr-9 pl-3 text-body text-on-paper placeholder:text-on-paper-muted"
            />
            <svg
              aria-hidden
              viewBox="0 0 20 20"
              className="pointer-events-none absolute top-3 right-5 size-5 text-on-paper-muted"
            >
              <path d="M17 4v8H3m5-5-5 5 5 5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </form>
        )}
      </div>
      {open && (
        <ul className="space-y-1 px-2 pb-2 empty:hidden">
          {newestFirst.map((note, i) => (
            <Fragment key={note.id}>
              {note.phase !== newestFirst[i - 1]?.phase && (
                <li className="px-2 pt-3 pb-1 text-caption text-ink-muted">
                  {getPhase(note.phase).phase.label}
                </li>
              )}
              <NoteLine
                note={note}
                onUpdate={(changes) => onUpdate(note.id, changes)}
                onRemove={() => onRemove(note.id)}
                onPlace={onPlace && (() => onPlace(note.body))}
              />
            </Fragment>
          ))}
        </ul>
      )}
    </section>
  );
}
