import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Card, ClueCard } from '@/components/common';
import { CharacterNotes } from '@/components/discussion/character-notes';
import { GameHeader } from '@/components/layout/game-header';
import { parseRound } from '@/lib/game/phases';
import { roundInfo, sharedBoard } from '@/lib/mock/game';
import { mockParticipants, mockScenario } from '@/lib/mock/lobby';

export const metadata: Metadata = { title: '토론' };

export default async function DiscussionPage({
  params,
}: PageProps<'/rooms/[code]/discussion/[round]'>) {
  const { code: rawCode, round: rawRound } = await params;
  const code = rawCode.toUpperCase();
  const round = parseRound(rawRound);
  if (!round) notFound();

  const playerOf = (characterId: string) =>
    mockParticipants.find((p) => p.characterId === characterId)?.nickname;

  return (
    <>
      <GameHeader code={code} phase={round === 1 ? 'discussion-1' : 'discussion-2'} />
      <main className="mx-auto grid w-full max-w-5xl gap-8 px-6 py-12 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex flex-col gap-10">
          <section className="flex flex-col gap-2">
            <p className="text-caption text-ink-muted">{round}턴 상황</p>
            <p className="text-body text-ink">{roundInfo[round].story}</p>
          </section>

          <section className="flex flex-col gap-4">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-heading">공유 카드판</h2>
              <p className="text-caption text-ink-muted">모두에게 공개된 카드</p>
            </div>
            {/* TODO: 서버 연동 후 공유 카드판을 실시간으로 받아온다. */}
            <div className="grid gap-3 sm:grid-cols-2">
              {sharedBoard.map((c) => (
                <ClueCard key={c.id} code={c.code} title={c.title} visibility="public">
                  {c.body}
                  <span className="mt-2 block text-caption">올린 사람 · {c.sharedBy}</span>
                </ClueCard>
              ))}
            </div>
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="text-heading">인물 정리 노트</h2>
            <CharacterNotes characters={mockScenario.characters} />
          </section>
        </div>

        <aside>
          <Card className="flex flex-col p-5">
            <h2 className="text-heading">용의자</h2>
            <ul className="mt-2 divide-y divide-line">
              {mockScenario.characters.map((c) => (
                <li key={c.id} className="flex flex-col py-3">
                  <span className="text-body-sm font-medium text-ink">{c.name}</span>
                  <span className="text-caption text-ink-muted">
                    {c.role}
                    {playerOf(c.id) && ` · ${playerOf(c.id)}`}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </aside>
      </main>
    </>
  );
}
