import { useEffect, useEffectEvent, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { NOTE_MAX_LENGTH } from '@/components/notebook/NotebookSection';

/** 쓰기를 멈추고 이만큼(ms) 지나면 저장한다 */
const SAVE_DELAY = 800;

export interface DashboardNoteEditorProps {
  note: string;
  /** 방금 꺼낸 포스트잇이면 바로 쓸 수 있게 한다. */
  autoFocus: boolean;
  /** 선으로 이을 상대를 고르는 중이면 글 대신 포스트잇을 고른다. */
  onPick?: () => void;
  onSave: (note: string) => void;
  onPointerDown: (e: PointerEvent<HTMLElement>) => void;
  onKeyDown: (e: KeyboardEvent<HTMLElement>) => void;
}

/** 내 대시보드의 포스트잇. 위쪽을 잡아 옮기고 아래에 바로 쓴다. */
export function DashboardNoteEditor({
  note,
  autoFocus,
  onPick,
  onSave,
  onPointerDown,
  onKeyDown,
}: DashboardNoteEditorProps) {
  const [text, setText] = useState(note);
  const save = useEffectEvent(() => {
    if (text !== note) onSave(text);
  });

  useEffect(() => {
    const timer = setTimeout(() => save(), SAVE_DELAY);
    return () => clearTimeout(timer);
  }, [text]);
  // 쓰는 중에 차례가 바뀌면 다른 사람의 대시보드로 넘어간다. 그때까지 쓴 것을 남긴다.
  useEffect(() => () => save(), []);

  return (
    <>
      <button
        type="button"
        aria-label="포스트잇 옮기기. 화살표 키로도 옮길 수 있어요"
        onPointerDown={onPointerDown}
        onKeyDown={onKeyDown}
        onClick={(e) => e.detail === 0 && onPick?.()}
        className="flex h-7 shrink-0 cursor-grab touch-none items-center justify-center rounded-sm select-none hover:brightness-90 active:cursor-grabbing"
      >
        <span aria-hidden className="h-1 w-10 rounded-full bg-on-paper-muted opacity-50" />
      </button>
      <textarea
        aria-label="포스트잇 내용"
        autoFocus={autoFocus}
        value={text}
        readOnly={onPick !== undefined}
        maxLength={NOTE_MAX_LENGTH}
        placeholder="여기에 적어요"
        onClick={onPick}
        onChange={(e) => setText(e.target.value)}
        className="min-h-0 w-full flex-1 resize-none rounded-sm bg-transparent px-3 text-body-sm outline-none placeholder:text-on-paper-muted"
      />
    </>
  );
}
