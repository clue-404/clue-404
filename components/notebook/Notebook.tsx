'use client';

import { useState } from 'react';
import { addNote, removeNote, updateNote } from '@/apis/notes';
import { Button } from '@/components/common';
import { NotebookSection } from '@/components/notebook/NotebookSection';
import { useNotesMutation } from '@/hooks/useNotesMutation';
import { useNotesQuery } from '@/hooks/useNotesQuery';
import { useRoomPlayersQuery } from '@/hooks/useRoomPlayersQuery';
import type { NotePhase } from '@/types';

export interface NotebookProps {
  code: string;
  roomId: string;
  myId: string;
  /** 지금 단계. 새로 적는 줄에 같이 남는다. */
  phase: NotePhase;
  /** 한 줄을 내 대시보드에 올린다. 올릴 수 없는 단계에서는 비운다. */
  onPlace?: (body: string) => void;
}

/** 인물 수첩. 조사부터 토론까지 나만 보면서 적는다. 닫을 때까지 열려 있다. */
export function Notebook({ code, roomId, myId, phase, onPlace }: NotebookProps) {
  const [open, setOpen] = useState(false);
  const { data: players = [] } = useRoomPlayersQuery(code, roomId);
  const { data: notes = [], isError } = useNotesQuery(roomId);
  const add = useNotesMutation(roomId, addNote);
  const update = useNotesMutation(roomId, updateNote);
  const remove = useNotesMutation(roomId, removeNote);
  const failed = isError || add.isError || update.isError || remove.isError;

  const book = (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="size-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
    >
      <path d="M6 3h13v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM4 18h15M8 3v15" />
      <path d="M12 3v8l2-1.5 2 1.5V3" fill="currentColor" />
    </svg>
  );

  if (!open) {
    return (
      <Button
        variant="soft"
        onClick={() => setOpen(true)}
        className="fixed right-4 bottom-4 z-10 bg-card-back! md:sticky md:inset-auto md:top-4 md:h-18! md:w-13 md:shrink-0 md:flex-col md:gap-1! md:self-start md:px-0! md:max-lg:col-start-2 md:max-lg:row-span-2 md:max-lg:row-start-1"
      >
        {book}
        수첩
      </Button>
    );
  }

  const sections = [
    { id: null, name: '사건 메모' },
    ...players.filter((p) => p.user_id !== myId).map((p) => ({ id: p.user_id, name: p.nickname })),
  ];
  return (
    <aside
      aria-label="수첩"
      className="notebook-open fixed inset-0 z-20 flex min-h-0 flex-col overflow-hidden bg-surface text-ink md:sticky md:inset-auto md:top-4 md:h-[calc(100dvh-7rem)] md:w-68 md:shrink-0 md:self-start md:rounded-lg md:max-lg:col-start-2 md:max-lg:row-span-2 md:max-lg:row-start-1 xl:w-80"
    >
      <header className="flex shrink-0 items-center gap-3 bg-surface-raised px-4 py-3">
        {book}
        <div className="flex-1">
          <h2 className="text-heading">수첩</h2>
          <p className="text-caption text-ink-muted">나만 볼 수 있어요</p>
        </div>
        <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>
          접기
        </Button>
      </header>
      {failed && (
        <p role="alert" className="px-4 pt-3 text-body-sm text-warning">
          저장하지 못했어요. 잠시 후 다시 시도해요
        </p>
      )}
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain p-3">
        {sections.map(({ id, name }) => (
          <NotebookSection
            key={id ?? 'etc'}
            name={name}
            isPerson={id !== null}
            notes={notes.filter((n) => n.aboutUserId === id)}
            onAdd={(body) => add.mutateAsync({ roomId, aboutUserId: id, phase, body })}
            onUpdate={(noteId, changes) => update.mutate({ id: noteId, changes })}
            onRemove={(noteId) => remove.mutate({ id: noteId })}
            onPlace={onPlace}
          />
        ))}
      </div>
    </aside>
  );
}
