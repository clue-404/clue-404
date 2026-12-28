import type { Metadata } from 'next';
import { CardLabel } from '@/components/common';
import { GameHeader } from '@/components/layout/game-header';
import { intro } from '@/lib/mock/game';
import { mockScenario } from '@/lib/mock/lobby';

export const metadata: Metadata = { title: '사건 개요' };

export default async function StoryPage({ params }: PageProps<'/rooms/[code]/story'>) {
  const code = (await params).code.toUpperCase();

  return (
    <>
      <GameHeader code={code} phase="story" />
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-6 py-16">
        <div className="flex flex-col gap-3">
          <CardLabel>Case file · 01</CardLabel>
          <h2 className="text-title sm:text-display">{mockScenario.title}</h2>
        </div>
        <div className="flex flex-col gap-5 text-body text-ink">
          {intro.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <p className="text-caption text-ink-muted">
          모두 읽으면 다음 단계에서 내 인물의 설정과 개인 단서를 확인해요.
        </p>
      </main>
    </>
  );
}
