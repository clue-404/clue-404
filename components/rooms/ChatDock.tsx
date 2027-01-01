'use client';

import { useState, type ReactNode } from 'react';
import { Button } from '@/components/common';
import { ChatPanel } from '@/components/rooms/ChatPanel';
import { cn } from '@/utils/cn';

export interface ChatDockProps {
  code: string;
  roomId: string;
  myId: string;
  children: ReactNode;
}

/**
 * 대기실 채팅. 게임 단계 페이지에는 두지 않는다.
 * 데스크톱: 콘텐츠 왼쪽 칸에 항상 보인다. 모바일: 왼쪽 아래 버튼, 누르면 전체 화면.
 */
export function ChatDock({ code, roomId, myId, children }: ChatDockProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="mx-auto flex w-full max-w-[100rem] flex-1">
      {/* 데스크톱 */}
      <section
        aria-label="채팅"
        className={cn(
          'sticky top-4 my-4 ml-6 hidden h-[calc(100dvh-2rem)] w-80 shrink-0 flex-col overflow-hidden rounded-lg border border-line bg-surface lg:flex',
        )}
      >
        <h2 className="flex h-12 shrink-0 items-center border-b border-line px-5 text-heading">
          채팅
        </h2>
        <ChatPanel code={code} roomId={roomId} myId={myId} />
      </section>

      <div className="flex min-w-0 flex-1 flex-col">{children}</div>

      {/* 모바일 */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        className={cn(
          'fixed bottom-4 left-4 z-10 flex h-12 items-center rounded-full border border-line-strong bg-surface-raised px-5 text-body-sm text-ink shadow-overlay lg:hidden',
        )}
      >
        채팅
      </button>
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="채팅"
          className="fixed inset-0 z-30 flex flex-col bg-bg lg:hidden"
        >
          <div className="flex h-14 items-center justify-between border-b border-line px-5">
            <h2 className="text-heading">채팅</h2>
            <Button variant="ghost" size="sm" onClick={() => setMobileOpen(false)}>
              닫기
            </Button>
          </div>
          <ChatPanel code={code} roomId={roomId} myId={myId} />
        </div>
      )}
    </div>
  );
}
