import type { KeyboardEvent, PointerEvent } from 'react';
import type { DashboardItem } from '@/types';
import { cn } from '@/utils/cn';

export interface DashboardCardProps {
  item: DashboardItem;
  /** 내 대시보드일 때만 있다. 없으면 보기만 한다. */
  actions?: {
    /** 선을 이으려고 먼저 고른 카드인지 */
    linking: boolean;
    onPointerDown: (e: PointerEvent<HTMLElement>) => void;
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => void;
    onToggleVisibility: () => void;
    onLink: () => void;
    onRemove: () => void;
  };
  onOpen: () => void;
}

const actionStyles = 'rounded-sm px-1.5 py-0.5 text-caption hover:bg-bg';

/** 대시보드에 놓인 카드나 메모 한 장 */
export function DashboardCard({ item, actions, onOpen }: DashboardCardProps) {
  const { clue, note, isPublic } = item;
  return (
    <article
      className={cn(
        'flex w-44 flex-col rounded-md',
        actions && !isPublic ? 'bg-surface-raised' : 'bg-line',
        actions?.linking && 'outline-2 outline-accent-text',
      )}
    >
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
        {clue && <span className="text-body-sm font-medium text-ink">{clue.title}</span>}
        <span
          className={cn(
            'line-clamp-3 text-caption break-words',
            clue ? 'text-ink-muted' : 'text-ink',
          )}
        >
          {clue?.body ?? note}
        </span>
      </button>
      {actions && (
        <div className="flex items-center justify-between gap-1 px-1.5 pb-1.5">
          <button
            type="button"
            aria-pressed={isPublic}
            onClick={actions.onToggleVisibility}
            className={cn(actionStyles, isPublic ? 'text-accent-text' : 'text-ink-muted')}
          >
            {isPublic ? '모두에게 보임' : '나만 보임'}
          </button>
          <span className="flex">
            <button
              type="button"
              onClick={actions.onLink}
              className={cn(actionStyles, 'text-ink-muted')}
            >
              {actions.linking ? '취소' : '잇기'}
            </button>
            <button
              type="button"
              onClick={actions.onRemove}
              className={cn(actionStyles, 'text-ink-muted')}
            >
              치우기
            </button>
          </span>
        </div>
      )}
    </article>
  );
}
