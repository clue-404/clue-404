'use client';

import { Fragment, useState } from 'react';
import { Portrait } from '@/components/common';
import { NoteLine } from '@/components/notebook/NoteLine';
import type { PlayerNote } from '@/types';
import { cn } from '@/utils/cn';
import { getPhase } from '@/utils/game';

export interface NotebookSectionProps {
  name: string;
  /** false면 여러 사람에게 걸친 일을 적는 '사건 메모' 칸 */
  isPerson: boolean;
  notes: PlayerNote[];
  onAdd: (body: string) => Promise<void>;
  onUpdate: (id: string, changes: Partial<Pick<PlayerNote, 'body' | 'isSuspicious'>>) => void;
  onRemove: (id: string) => void;
  onPlace?: (body: string) => void;
  /** 이 사람의 사진첩을 연다. */
  onOpenAlbum?: () => void;
  /** 적은 것이 없어도 펼쳐 둔다. */
  defaultOpen?: boolean;
}

export const NOTE_MAX_LENGTH = 200;

/** 수첩에서 한 사람의 포스트잇. 접으면 의심이 남아 있는지만 보인다. */
export function NotebookSection({
  name,
  isPerson,
  notes,
  onAdd,
  onUpdate,
  onRemove,
  onPlace,
  onOpenAlbum,
  defaultOpen = !isPerson,
}: NotebookSectionProps) {
  // 누르기 전에는 적은 것이 있는 사람만 펼친다. 사건 메모는 늘 펼쳐 둔다.
  const [toggled, setToggled] = useState<boolean | null>(null);
  const open = toggled ?? (defaultOpen || notes.length > 0);
  const [draft, setDraft] = useState('');
  // 쓰는 칸이 위에 있으니 방금 적은 줄이 바로 아래에 보이게 한다.
  const newestFirst = notes.toReversed();
  const hasSuspicion = notes.some((n) => n.isSuspicious);

  const submit = async () => {
    const body = draft.trim();
    if (!body) return;
    // 바로 다음 줄을 적을 수 있게 먼저 비우고, 저장하지 못하면 되돌려 놓는다.
    setDraft('');
    await onAdd(body).catch(() => setDraft((d) => d || body));
  };

  return (
    <section
      aria-label={isPerson ? `${name} 메모` : name}
      className={cn(
        'flex shrink-0 flex-col rounded-sm bg-portrait text-on-paper shadow-overlay',
        open && 'aspect-square',
      )}
    >
      <div className="flex items-center">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setToggled(!open)}
          className="flex min-h-12 min-w-0 flex-1 items-center gap-2.5 px-3 py-2 text-left hover:brightness-90"
        >
          {isPerson && <Portrait name={name} shape="avatar" className="bg-paper! text-on-paper!" />}
          <span className="min-w-0 flex-1 text-body font-medium [overflow-wrap:anywhere]">
            {name}
          </span>
          {hasSuspicion && (
            <span className="rounded-sm bg-accent-soft px-2 py-1 text-caption text-ink">의심</span>
          )}
          <svg aria-hidden viewBox="0 0 16 16" className={cn('size-4', open && 'rotate-180')}>
            <path d="m3 6 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </button>
        {onOpenAlbum && (
          <button
            type="button"
            aria-label={`${name} 사진첩`}
            onClick={onOpenAlbum}
            className="mr-2 min-h-9 rounded-sm bg-paper px-2.5 text-caption hover:brightness-90 any-pointer-coarse:min-h-11"
          >
            사진첩
          </button>
        )}
      </div>
      {open && (
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-3 pb-3">
          <textarea
            // 직접 펼쳤으면 바로 쓸 수 있게 한다.
            autoFocus={toggled === true}
            aria-label={isPerson ? `${name} 새 메모` : '새 사건 메모'}
            value={draft}
            rows={3}
            maxLength={NOTE_MAX_LENGTH}
            placeholder={
              isPerson ? '기억할 말이나 행동을 적고 엔터' : '사건, 시간, 장소를 적고 엔터'
            }
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              // 한글을 조합하는 중의 엔터는 글자를 끝내는 것이고, Shift+엔터는 줄을 바꾼다.
              if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return;
              e.preventDefault();
              void submit();
            }}
            className={cn(
              'w-full shrink-0 resize-none rounded-sm bg-paper p-3 text-body placeholder:text-on-paper-muted',
              notes.length === 0 && 'flex-1',
            )}
          />
          <ul className="flex flex-col gap-3 empty:hidden">
            {newestFirst.map((note, i) => (
              <Fragment key={note.id}>
                {note.phase !== newestFirst[i - 1]?.phase && (
                  <li className="px-2 text-caption text-on-paper-muted">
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
        </div>
      )}
    </section>
  );
}
