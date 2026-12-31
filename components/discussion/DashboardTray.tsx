'use client';

import { useState, type FormEvent } from 'react';
import { Button } from '@/components/common';
import { useDiscussion } from '@/hooks/useDiscussion';

const NOTE_MAX_LENGTH = 200;

/** 내 대시보드 아래에서 카드를 올리고 메모를 쓰는 곳 */
export function DashboardTray() {
  const { isMine, dashboard, add, addItem } = useDiscussion();
  const [note, setNote] = useState('');
  const disabled = add.isPending;
  const unplacedClues = dashboard?.unplacedClues;
  if (!isMine || !unplacedClues) return null;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!note.trim()) return;
    addItem({ note: note.trim() });
    setNote('');
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <section className="flex flex-col gap-2">
        <h3 className="text-body-sm font-medium">아직 안 올린 카드</h3>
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
      <form onSubmit={submit} className="flex flex-col gap-2">
        <label htmlFor="dashboard-note" className="text-body-sm font-medium">
          메모
        </label>
        <div className="flex gap-2">
          <input
            id="dashboard-note"
            value={note}
            maxLength={NOTE_MAX_LENGTH}
            placeholder="의심스러운 점"
            onChange={(e) => setNote(e.target.value)}
            className="h-8 min-w-0 flex-1 rounded-md bg-surface-raised px-3 text-body-sm text-ink placeholder:text-ink-muted"
          />
          <Button type="submit" size="sm" variant="soft" disabled={disabled || !note.trim()}>
            메모 올리기
          </Button>
        </div>
      </form>
    </div>
  );
}
