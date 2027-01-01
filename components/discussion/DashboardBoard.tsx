'use client';

import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { DashboardCard } from '@/components/discussion/DashboardCard';
import type { Dashboard, DashboardItem, DashboardItemChanges } from '@/types';
import { cn } from '@/utils/cn';

export interface DashboardBoardProps {
  dashboard: Dashboard;
  /** 내 대시보드일 때만 있다. 없으면 보기만 한다. */
  edit?: {
    onChange: (id: string, changes: DashboardItemChanges) => void;
    /** 두 장을 잇는다. 이미 이어져 있으면 끊는다. */
    onToggleLink: (fromId: string, toId: string) => void;
    onRemove: (id: string) => void;
    /** 방금 꺼낸 포스트잇 */
    newNoteId: string | null;
    /** 공개 범위를 저장하고 있는 항목 */
    savingId?: string;
  };
  onOpen: (item: DashboardItem) => void;
  /** 아무것도 없을 때 보여줄 말 */
  empty: ReactNode;
}

/** 이만큼(px) 움직이기 전에는 끌기가 아니라 누르기로 본다 */
const DRAG_THRESHOLD = 4;
const KEY_STEP = 2;
const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-KEY_STEP, 0],
  ArrowRight: [KEY_STEP, 0],
  ArrowUp: [0, -KEY_STEP],
  ArrowDown: [0, KEY_STEP],
};

const clamp = (percent: number) => Math.min(100, Math.max(0, percent));

/** 카드와 메모를 자유롭게 놓고 선으로 잇는 판 */
export function DashboardBoard({ dashboard, edit, onOpen, empty }: DashboardBoardProps) {
  const boardRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<{ id: string; x: number; y: number } | null>(null);
  const [linkFrom, setLinkFrom] = useState<string | null>(null);

  const items = dashboard.items.map((i) => (drag?.id === i.id ? { ...i, ...drag } : i));
  const positions = new Map(items.map((i) => [i.id, i]));

  const press = (item: DashboardItem) => {
    if (!edit || !linkFrom) {
      // 내 포스트잇은 그 자리에서 읽고 쓰므로 크게 열지 않는다.
      if (!edit || item.note === null) onOpen(item);
      return;
    }
    if (linkFrom !== item.id) edit.onToggleLink(linkFrom, item.id);
    setLinkFrom(null);
  };

  const startDrag = (e: PointerEvent<HTMLElement>, item: DashboardItem) => {
    const board = boardRef.current;
    if (!board || !edit || e.button !== 0) return;
    const target = e.currentTarget;
    // 카드도 자리만큼 같이 밀리므로, 카드 크기를 뺀 만큼이 움직일 수 있는 거리다.
    const card = target.closest('article');
    const width = board.clientWidth - (card?.offsetWidth ?? 0);
    const height = board.clientHeight - (card?.offsetHeight ?? 0);
    const [startX, startY] = [e.clientX, e.clientY];
    let moved: { x: number; y: number } | null = null;

    const onMove = (ev: globalThis.PointerEvent) => {
      const [dx, dy] = [ev.clientX - startX, ev.clientY - startY];
      if (!moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      moved = {
        x: clamp(item.x + (dx / width) * 100),
        y: clamp(item.y + (dy / height) * 100),
      };
      setDrag({ id: item.id, ...moved });
    };
    const finish = (ev: globalThis.PointerEvent) => {
      target.removeEventListener('pointermove', onMove);
      target.removeEventListener('pointerup', finish);
      target.removeEventListener('pointercancel', finish);
      setDrag(null);
      if (ev.type === 'pointercancel') return;
      if (moved) edit.onChange(item.id, moved);
      else press(item);
    };
    target.setPointerCapture(e.pointerId);
    target.addEventListener('pointermove', onMove);
    target.addEventListener('pointerup', finish);
    target.addEventListener('pointercancel', finish);
  };

  const moveByKey = (e: KeyboardEvent, item: DashboardItem) => {
    const step = ARROWS[e.key];
    if (!step || !edit) return;
    e.preventDefault();
    edit.onChange(item.id, { x: clamp(item.x + step[0]), y: clamp(item.y + step[1]) });
  };

  return (
    <div className="flex flex-1 flex-col gap-2">
      <div
        ref={boardRef}
        className="relative min-h-96 flex-1 overflow-hidden rounded-lg bg-surface"
      >
        {items.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center text-body-sm text-ink-muted">
            {empty}
          </div>
        )}
        <svg
          aria-hidden
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full text-ink-muted"
        >
          {dashboard.links.map(({ fromId, toId }) => {
            const from = positions.get(fromId);
            const to = positions.get(toId);
            if (!from || !to) return null;
            return (
              <line
                key={`${fromId}-${toId}`}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke="currentColor"
                strokeWidth={2}
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
        </svg>
        {items.map((item) => (
          <div
            key={item.id}
            className={cn('absolute focus-within:z-1 hover:z-1', drag?.id === item.id && 'z-1')}
            // 자리(%)만큼 카드 자신도 밀어서, 글이 길어 카드가 커져도 판 밖으로 나가지 않는다.
            // 선은 카드 안의 같은 % 자리에 닿는다.
            style={{
              left: `${item.x}%`,
              top: `${item.y}%`,
              transform: `translate(-${item.x}%, -${item.y}%)`,
            }}
          >
            <DashboardCard
              item={item}
              onOpen={() => press(item)}
              actions={
                edit && {
                  linking: linkFrom === item.id,
                  picking: linkFrom !== null,
                  saving: edit.savingId === item.id,
                  isNew: edit.newNoteId === item.id,
                  onSaveNote: (note) => edit.onChange(item.id, { note }),
                  onPointerDown: (e) => startDrag(e, item),
                  onKeyDown: (e) => moveByKey(e, item),
                  onToggleVisibility: () => edit.onChange(item.id, { isPublic: !item.isPublic }),
                  onLink: () => setLinkFrom(linkFrom === item.id ? null : item.id),
                  onRemove: () => {
                    if (linkFrom === item.id) setLinkFrom(null);
                    edit.onRemove(item.id);
                  },
                }
              }
            />
          </div>
        ))}
      </div>
      {edit && (
        <p aria-live="polite" className="h-6 text-body-sm text-ink-muted">
          {linkFrom && '이을 카드를 눌러요. 이미 이어진 카드를 누르면 선이 지워져요.'}
        </p>
      )}
    </div>
  );
}
