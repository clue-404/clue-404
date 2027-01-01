'use client';

import Image from 'next/image';
import { useState } from 'react';
import { Button, Modal } from '@/components/common';
import { DashboardBoard } from '@/components/discussion/DashboardBoard';
import { useDiscussion } from '@/hooks/useDiscussion';

/** 고른 사람의 대시보드. 카드를 누르면 크게 보고, 내 것이면 고칠 수 있다. */
export function ViewedDashboard() {
  const { viewedId, isMine, dashboard, update, remove, toggleLink, newNoteId } = useDiscussion();
  const [openedId, setOpenedId] = useState<string | null>(null);
  // 보고 있던 것이 숨겨지거나 치워지면 창도 닫힌다.
  const opened = dashboard?.items.find((i) => i.id === openedId);

  if (!dashboard) return <div aria-busy className="min-h-96 flex-1 rounded-lg bg-surface" />;
  return (
    <>
      <DashboardBoard
        // 다른 사람의 판으로 넘어가면 끌던 카드나 잇던 선을 잊는다.
        key={viewedId}
        dashboard={dashboard}
        onOpen={(item) => setOpenedId(item.id)}
        empty={isMine ? '카드와 메모를 올려 추리를 정리해요.' : '아직 보여준 카드가 없어요.'}
        edit={
          isMine
            ? {
                onChange: (id, changes) => update.mutate({ id, changes }),
                newNoteId,
                onToggleLink: toggleLink,
                onRemove: (id) => remove.mutate({ id }),
                savingId:
                  update.isPending && update.variables.changes.isPublic !== undefined
                    ? update.variables.id
                    : undefined,
              }
            : undefined
        }
      />
      {opened && (
        <Modal title={opened.clue?.title ?? '메모'} onClose={() => setOpenedId(null)}>
          {opened.clue?.imagePath && (
            <div className="relative h-56 w-full shrink-0">
              {/* 이야기를 만든 사람이 올린 그림이라 크기와 주소를 미리 알 수 없다. */}
              <Image
                src={opened.clue.imagePath}
                alt=""
                fill
                unoptimized
                className="object-contain"
              />
            </div>
          )}
          <p className="text-body whitespace-pre-line text-ink">
            {opened.clue?.body ?? (opened.note || '빈 포스트잇')}
          </p>
          <Button variant="soft" onClick={() => setOpenedId(null)}>
            닫기
          </Button>
        </Modal>
      )}
    </>
  );
}
