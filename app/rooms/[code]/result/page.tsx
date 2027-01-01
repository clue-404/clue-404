import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getRoom } from '@/apis/rooms';
import { getScenarioCharacters } from '@/apis/scenarios';
import { getRoomResult } from '@/apis/votes';
import { Badge, ButtonLink, Card, CardLabel } from '@/components/common';
import { GameHeader } from '@/components/layout/GameHeader';
import { GameNotice } from '@/components/layout/GameNotice';
import { PhaseSync } from '@/components/layout/PhaseSync';
import { createClient } from '@/lib/supabase/server';
import type { RoomPhase } from '@/types';
import { roomPhaseHref } from '@/utils/game';
import { isSolved } from '@/utils/vote';

export const metadata: Metadata = { title: '진상 공개' };

export default async function ResultPage({ params }: PageProps<'/rooms/[code]/result'>) {
  const code = (await params).code.toUpperCase();
  const supabase = await createClient();

  const { data: auth } = await supabase.auth.getClaims();
  // 로그인하지 않았거나 참가하지 않은 방은 RLS 때문에 보이지 않는다.
  const room = auth?.claims.sub ? await getRoom(supabase, code) : null;
  if (!room?.scenario) {
    return <GameNotice code={code} phase="result" message="참가한 방의 진상만 볼 수 있어요." />;
  }

  // 진상 공개 단계가 아니면 방이 지금 있는 단계로 보낸다.
  if (room.phase !== 'result') redirect(roomPhaseHref(code, room.phase as RoomPhase));

  const [characters, result] = await Promise.all([
    getScenarioCharacters(supabase, room.scenario.id, { playableOnly: true }),
    getRoomResult(supabase, code),
  ]);
  if (!result) {
    return <GameNotice code={code} phase="result" message="진상을 불러오지 못했어요." />;
  }

  const culprit = characters.find((c) => c.id === result.culpritId);
  const totalVotes = Object.values(result.votes).reduce((a, b) => a + b, 0);
  const solved = isSolved(result);

  return (
    <>
      <PhaseSync code={code} phase="result" />
      <GameHeader code={code} phase="result" />
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-12 px-6 py-16">
        <section className="flex flex-col gap-3">
          <CardLabel>Verdict</CardLabel>
          <h2 className="text-title sm:text-display">범인은 {culprit?.name ?? '알 수 없음'}</h2>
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
