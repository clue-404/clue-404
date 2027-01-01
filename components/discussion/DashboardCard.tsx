import type { KeyboardEvent, PointerEvent } from 'react';
import { DashboardNoteEditor } from '@/components/discussion/DashboardNoteEditor';
import type { DashboardItem } from '@/types';
import { cn } from '@/utils/cn';

export interface DashboardCardProps {
  item: DashboardItem;
  /** 내 대시보드일 때만 있다. 없으면 보기만 한다. */
  actions?: {
    /** 선을 이으려고 먼저 고른 카드인지 */
    linking: boolean;
    /** 선으로 이을 상대를 고르는 중인지 */
    picking: boolean;
    /** 방금 꺼낸 포스트잇인지 */
    isNew: boolean;
    onSaveNote: (note: string) => void;
    /** 공개 범위를 저장하는 중인지. 저장된 뒤에만 표시가 바뀐다. */
    saving: boolean;
    onPointerDown: (e: PointerEvent<HTMLElement>) => void;
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => void;
    onToggleVisibility: () => void;
    onLink: () => void;
    onRemove: () => void;
  };
  onOpen: () => void;
}

const actionStyles = 'rounded-sm px-1.5 py-0.5 text-caption hover:brightness-75';

/** 대시보드에 놓인 카드나 메모 한 장 */
export function DashboardCard({ item, actions, onOpen }: DashboardCardProps) {
  const { clue, note, isPublic } = item;
  return (
    <article
      className={cn(
        'flex w-44 flex-col',
        // 메모는 수첩과 같은 정사각형 포스트잇이다. 모두에게 보이면 더 밝다.
        note === null ? 'rounded-md' : 'aspect-square rounded-sm shadow-overlay',
        isPublic && 'bg-paper text-on-paper',
        !isPublic && (note === null ? 'bg-card-back text-ink' : 'bg-portrait text-on-paper'),
        actions?.linking && 'outline-2 outline-accent-text',
      )}
    >
      {note !== null && actions ? (
        <DashboardNoteEditor
          note={note}
          autoFocus={actions.isNew}
          onPick={actions.picking ? onOpen : undefined}
          onSave={actions.onSaveNote}
          onPointerDown={actions.onPointerDown}
          onKeyDown={actions.onKeyDown}
        />
      ) : (
        <button
          type="button"
          onPointerDown={actions?.onPointerDown}
          onKeyDown={actions?.onKeyDown}
          // 마우스와 터치는 onPointerDown 쪽에서 끌기와 누르기를 구분한다. 키보드로 눌렀을 때만 연다.
          onClick={(e) => (!actions || e.detail === 0) && onOpen()}
          className={cn(
            'flex flex-col gap-1 rounded-md p-3 text-left',
            actions && 'cursor-grab touch-none select-none active:cursor-grabbing',
          )}
        >
          {clue && <span className="text-body-sm font-medium">{clue.title}</span>}
          <span
            className={cn(
              'text-caption break-words',
              note === null
                ? 'line-clamp-12 whitespace-pre-line'
                : 'line-clamp-8 whitespace-pre-line',
            )}
          >
            {clue?.body ?? (note || '빈 포스트잇')}
          </span>
        </button>
      )}
      {actions && (
        <div className="flex items-center justify-between gap-1 px-1.5 pb-1.5">
          <label
            className={cn(actionStyles, 'flex cursor-pointer items-center gap-1.5 font-medium')}
          >
            <input
              type="checkbox"
              checked={isPublic}
              disabled={actions.saving}
              onChange={actions.onToggleVisibility}
              className="size-4 accent-on-paper scheme-light"
            />
            모두 공개
          </label>
          <span className="flex">
            <button type="button" onClick={actions.onLink} className={actionStyles}>
              {actions.linking ? '취소' : '잇기'}
            </button>
            <button type="button" onClick={actions.onRemove} className={actionStyles}>
              치우기
            </button>
          </span>
        </div>
      )}
    </article>
  );
}
