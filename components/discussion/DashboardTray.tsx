'use client';

import { Button } from '@/components/common';
import { useDiscussion } from '@/hooks/useDiscussion';

/** 내 대시보드 아래에서 포스트잇을 꺼내고 카드를 올리는 곳 */
export function DashboardTray() {
  const { isMine, dashboard, add, addItem } = useDiscussion();
  const disabled = add.isPending;
  const unplacedClues = dashboard?.unplacedClues;
  if (!isMine || !unplacedClues) return null;

  return (
    <div className="flex flex-wrap items-start gap-6">
      <Button
        disabled={disabled}
        onClick={() => addItem({ note: '' })}
        className="size-24! flex-col rounded-sm! bg-portrait! px-2! text-on-paper! hover:brightness-110"
      >
        <span aria-hidden className="text-title">
          +
        </span>
        포스트잇
      </Button>
      <section className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <h3 className="text-body-sm font-medium">아직 안 올린 카드</h3>
          <p className="text-caption text-ink-muted">
            나만 볼 수 있어요. 올려도 처음엔 나만 보여요
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {unplacedClues.length === 0 && (
            <p className="text-body-sm text-ink-muted">가진 카드를 모두 올렸어요.</p>
          )}
          {unplacedClues.map((c) => (
            <Button
              key={c.id}
              size="sm"
              variant="soft"
              disabled={disabled}
              onClick={() => addItem({ clueId: c.id })}
            >
              {c.title}
            </Button>
          ))}
        </div>
      </section>
    </div>
  );
}
