import type { Metadata } from 'next';
import { Card, CardLabel, ClueCard } from '@/components/common';
import { GameHeader } from '@/components/layout/game-header';
import { myCharacter, privateClues } from '@/lib/mock/game';

export const metadata: Metadata = { title: '개인 단서 확인' };

export default async function BriefingPage({ params }: PageProps<'/rooms/[code]/briefing'>) {
  const code = (await params).code.toUpperCase();

  return (
    <>
      <GameHeader code={code} phase="briefing" />
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-12 px-6 py-12">
        <section className="flex flex-col gap-2">
          <CardLabel>Character sheet</CardLabel>
          <h2 className="text-title">
            {myCharacter.name}
            <span className="ml-3 text-body text-ink-muted">{myCharacter.role}</span>
          </h2>
          <p className="text-caption text-ink-muted">
            이 내용은 나에게만 보여요. 다른 사람에게 그대로 보여주지 마세요.
          </p>
        </section>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <Card className="flex flex-col gap-4">
            <h3 className="text-heading">설정</h3>
            <div className="flex flex-col gap-4 text-body text-ink">
              {myCharacter.sheet.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </Card>
          <Card className="flex flex-col gap-4">
            <h3 className="text-heading">목표</h3>
            <ol className="flex list-decimal flex-col gap-2 pl-5 text-body-sm text-ink">
              {myCharacter.goals.map((g) => (
                <li key={g}>{g}</li>
              ))}
            </ol>
          </Card>
        </div>

        <section className="flex flex-col gap-4">
          <h3 className="text-heading">개인 단서</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {privateClues.map((c) => (
              <ClueCard key={c.id} code={c.code} title={c.title}>
                {c.body}
              </ClueCard>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
