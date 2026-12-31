'use client';

import { useState } from 'react';
import { NOTE_MAX_LENGTH } from '@/components/notebook/NotebookSection';
import type { PlayerNote } from '@/types';
import { cn } from '@/utils/cn';

export interface NoteLineProps {
  note: PlayerNote;
  onUpdate: (changes: Partial<Pick<PlayerNote, 'body' | 'isSuspicious'>>) => void;
  onRemove: () => void;
  onPlace?: () => void;
}

const actionStyle =
  'min-h-7 rounded-sm px-1.5 text-on-paper-muted hover:bg-paper hover:text-on-paper any-pointer-coarse:min-h-11';

/** 포스트잇에 적힌 한 줄. 글을 누르면 고칠 수 있다. */
export function NoteLine({ note, onUpdate, onRemove, onPlace }: NoteLineProps) {
  const [editing, setEditing] = useState(false);
  const [placed, setPlaced] = useState(false);

  const save = (value: string) => {
    setEditing(false);
    const body = value.trim();
    if (body && body !== note.body) onUpdate({ body });
  };

  return (
    <li className="flex flex-col gap-1">
      {editing ? (
        <textarea
          autoFocus
          aria-label="메모 고치기"
          rows={3}
          className="w-full resize-none rounded-sm bg-paper p-2 text-body text-on-paper"
          defaultValue={note.body}
          maxLength={NOTE_MAX_LENGTH}
          onBlur={(e) => save(e.currentTarget.value)}
          onKeyDown={(e) => {
            // 한글을 조합하는 중의 엔터는 글자를 끝내는 것이라 저장하지 않는다.
            if (e.nativeEvent.isComposing) return;
            if (e.key === 'Enter' && !e.shiftKey) e.currentTarget.blur();
            if (e.key === 'Escape') setEditing(false);
          }}
        />
      ) : (
        <button
          type="button"
          title="눌러서 고치기"
          onClick={() => setEditing(true)}
          className={cn(
            'w-full rounded-sm px-2 py-1 text-left text-body [overflow-wrap:anywhere] whitespace-pre-line hover:bg-paper',
            note.isSuspicious && 'bg-accent-soft text-ink hover:bg-accent-soft!',
          )}
        >
          {note.body}
        </button>
      )}
      <div className="flex flex-wrap items-center gap-1 text-caption">
        <button
          type="button"
          aria-pressed={note.isSuspicious}
          className={cn(actionStyle, note.isSuspicious && 'font-bold')}
          onClick={() => onUpdate({ isSuspicious: !note.isSuspicious })}
        >
          의심
        </button>
        {onPlace && (
          <button
            type="button"
            disabled={placed}
            className={actionStyle}
            onClick={() => {
              onPlace();
              setPlaced(true);
            }}
          >
            {placed ? '올렸어요' : '대시보드에 올리기'}
          </button>
        )}
        <button type="button" onClick={onRemove} className={cn(actionStyle, 'ml-auto')}>
          지우기
        </button>
      </div>
    </li>
  );
}
