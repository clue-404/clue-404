'use client';

import { useState } from 'react';
import { NOTE_MAX_LENGTH } from '@/components/notebook/NotebookSection';
import type { PlayerNote } from '@/types';

export interface NoteLineProps {
  note: PlayerNote;
  onUpdate: (changes: Partial<Pick<PlayerNote, 'body' | 'isSuspicious'>>) => void;
  onRemove: () => void;
  onPlace?: () => void;
}

// 단추는 줄 위에 겹쳐 띄워서, 마우스를 올려도 다음 줄이 밀리지 않는다.
const actionStyle =
  'min-h-7 scroll-mt-28 rounded-sm px-1 hover:bg-card-back any-pointer-coarse:min-h-11';

/** 수첩의 한 줄. 글을 누르면 고칠 수 있다. */
export function NoteLine({ note, onUpdate, onRemove, onPlace }: NoteLineProps) {
  const [editing, setEditing] = useState(false);
  const [placed, setPlaced] = useState(false);

  const save = (value: string) => {
    setEditing(false);
    const body = value.trim();
    if (body && body !== note.body) onUpdate({ body });
  };

  return (
    <li
      className={
        note.isSuspicious
          ? 'group/note relative rounded-md bg-accent-soft pr-1 pl-3 before:absolute before:top-3 before:left-1 before:size-1.5 before:rounded-full before:bg-accent-text'
          : 'group/note relative rounded-md px-1 focus-within:bg-surface hover:bg-surface'
      }
    >
      {editing ? (
        <input
          autoFocus
          aria-label="메모 고치기"
          className="h-10 w-full scroll-mt-28 rounded-sm bg-paper px-2 text-body text-on-paper"
          defaultValue={note.body}
          maxLength={NOTE_MAX_LENGTH}
          onBlur={(e) => save(e.currentTarget.value)}
          onKeyDown={(e) => {
            // 한글을 조합하는 중의 엔터는 글자를 끝내는 것이라 저장하지 않는다.
            if (e.nativeEvent.isComposing) return;
            if (e.key === 'Enter') e.currentTarget.blur();
            if (e.key === 'Escape') setEditing(false);
          }}
        />
      ) : (
        <button
          type="button"
          title="눌러서 고치기"
          onClick={() => setEditing(true)}
          className="block w-full scroll-mt-28 rounded-sm px-1 py-1 text-left text-body-sm [overflow-wrap:anywhere] text-ink any-pointer-coarse:min-h-11"
        >
          {note.body}
        </button>
      )}
      <div
        className={`flex flex-wrap items-center gap-1 rounded-md text-caption ${note.isSuspicious ? 'bg-accent-soft' : 'bg-surface'} ${editing ? '' : 'top-0 right-1 max-w-[calc(100%-1.5rem)] [@media(hover:hover)]:pointer-events-none [@media(hover:hover)]:absolute [@media(hover:hover)]:opacity-0'} group-focus-within/note:pointer-events-auto group-focus-within/note:opacity-100 group-hover/note:pointer-events-auto group-hover/note:opacity-100 any-pointer-coarse:pointer-events-auto! any-pointer-coarse:static! any-pointer-coarse:max-w-full any-pointer-coarse:opacity-100!`}
      >
        <button
          type="button"
          aria-pressed={note.isSuspicious}
          className={`${actionStyle} text-ink-muted hover:text-ink aria-pressed:bg-bg aria-pressed:text-accent-text`}
          onClick={() => onUpdate({ isSuspicious: !note.isSuspicious })}
        >
          의심
        </button>
        {onPlace && (
          <button
            type="button"
            disabled={placed}
            className={`${actionStyle} text-ink disabled:text-ink-muted`}
            onClick={() => {
              onPlace();
              setPlaced(true);
            }}
          >
            {placed ? '올렸어요' : '대시보드에 올리기'}
          </button>
        )}
        <button
          type="button"
          onClick={onRemove}
          className={`${actionStyle} ml-auto text-ink-muted hover:text-accent-text`}
        >
          지우기
        </button>
      </div>
    </li>
  );
}
