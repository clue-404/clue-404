import type { ReactNode } from 'react';

/** 게임 중 화면의 색과 바탕. 색은 globals.css의 game 테마에 있다. */
export function GameTheme({ children }: { children: ReactNode }) {
  return (
    <div data-theme="game" className="flex flex-1 flex-col bg-bg text-ink">
      {children}
    </div>
  );
}
