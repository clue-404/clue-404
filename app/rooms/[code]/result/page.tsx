import type { Metadata } from 'next';
import { Badge, ButtonLink, Card, CardLabel } from '@/components/common';
import { GameHeader } from '@/components/layout/game-header';
import { result } from '@/lib/mock/game';
import { mockScenario } from '@/lib/mock/lobby';

export const metadata: Metadata = { title: '진상 공개' };

export default async function ResultPage({ params }: PageProps<'/rooms/[code]/result'>) {
  const code = (await params).code.toUpperCase();
  const characters = mockScenario.characters;
  const culprit = characters.find((c) => c.id === result.culpritId)!;
  const totalVotes = Object.values(result.votes).reduce((a, b) => a + b, 0);
  const topVoted = Object.entries(result.votes).sort((a, b) => b[1] - a[1])[0]?.[0];
  const solved = topVoted === result.culpritId;

  return (
    <>
      <GameHeader code={code} phase="result" />
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-12 px-6 py-16">
        <section className="flex flex-col gap-3">
          <CardLabel>Verdict</CardLabel>
          <h2 className="text-title sm:text-display">범인은 {culprit.name}</h2>
          <div>
            {solved ? (
              <Badge tone="success" dot>
                사건 해결
              </Badge>
            ) : (
              <Badge tone="accent" dot>
                범인 검거 실패
              </Badge>
            )}
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <h3 className="text-heading">투표 결과</h3>
          <Card className="flex flex-col gap-4 p-5">
            {characters.map((c) => {
              const votes = result.votes[c.id] ?? 0;
              return (
                <div key={c.id} className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-body-sm">
                    <span className={c.id === result.culpritId ? 'text-ink' : 'text-ink-muted'}>
                      {c.name}
                    </span>
                    <span className="font-mono text-ink-muted">{votes}표</span>
                  </div>
                  <div className="h-1 rounded-full bg-surface-raised">
                    <div
                      className="h-full rounded-full bg-accent"
                      style={{ width: `${totalVotes ? (votes / totalVotes) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </Card>
        </section>

        <section className="flex flex-col gap-4">
          <h3 className="text-heading">사건의 진상</h3>
          <div className="flex flex-col gap-4 text-body text-ink">
            {result.truth.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </section>

        <ButtonLink href="/" className="self-start">
          처음으로
        </ButtonLink>
      </main>
    </>
  );
}
