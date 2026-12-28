'use client';

import { notFound } from 'next/navigation';
import { use, useState } from 'react';
import { Badge, Button, Card, ClueCard } from '@/components/common';
import { CardSlot } from '@/components/investigation/CardSlot';
import { RoomButton } from '@/components/investigation/RoomButton';
import { GameHeader } from '@/components/layout/GameHeader';
import { parseRound } from '@/utils/game';
import { TOKENS_PER_ROUND } from '@/constants';
import { roundInfo, rooms } from '@/mocks/game';
import type { GameCard } from '@/types';

export default function InvestigationPage({
  params,
}: PageProps<'/rooms/[code]/investigation/[round]'>) {
  const { code: rawCode, round: rawRound } = use(params);
  const code = rawCode.toUpperCase();
  const round = parseRound(rawRound);
  if (!round) notFound();
  const info = roundInfo[round];

  // 서버 연동 전: 카드 위치와 토큰은 이 화면 안에서만 바뀐다.
  const [roomId, setRoomId] = useState(info.openRoomIds[0]);
  const [roomCards, setRoomCards] = useState(info.cards);
  const [myCards, setMyCards] = useState<GameCard[]>([]);
  const [sharedIds, setSharedIds] = useState<string[]>([]);
  const [tokens, setTokens] = useState(TOKENS_PER_ROUND);
  const [lockedRoomId, setLockedRoomId] = useState<string | null>(null);

  const room = rooms.find((r) => r.id === roomId)!;
  const cardsHere = roomCards[roomId] ?? [];

  // TODO: 서버 연동 후 DB 함수로 처리한다. 동시에 요청하면 먼저 도착한 사람이 가져간다.
  const takeCard = (card: GameCard) => {
    if (tokens < card.cost) return;
    setTokens((t) => t - card.cost);
    setRoomCards((rc) => ({ ...rc, [roomId]: rc[roomId].filter((c) => c.id !== card.id) }));
    setMyCards((mine) => [...mine, card]);
  };

  return (
    <>
      <GameHeader code={code} phase={round === 1 ? 'investigation-1' : 'investigation-2'} />
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-6 py-12">
        <section className="flex flex-col gap-3">
          <p className="text-body text-ink">{info.story}</p>
          {info.privateStory && (
            <p className="rounded-lg border border-line bg-surface p-4 text-body-sm text-ink-muted">
              <span className="mr-2 text-caption text-accent-text">나에게만</span>
              {info.privateStory}
            </p>
          )}
        </section>

        <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)_300px]">
          <nav aria-label="방" className="flex flex-col gap-2">
            <h2 className="mb-1 text-caption text-ink-muted">이동할 방</h2>
            {rooms.map((r) => (
              <RoomButton
                key={r.id}
                name={r.name}
                kind={r.kind}
                open={info.openRoomIds.includes(r.id)}
                locked={lockedRoomId === r.id}
                cardCount={roomCards[r.id]?.length ?? 0}
                selected={r.id === roomId}
                onSelect={() => setRoomId(r.id)}
              />
            ))}
          </nav>

          <section className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-heading">{room.name}</h2>
              {room.kind === 'private' && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setLockedRoomId(lockedRoomId === roomId ? null : roomId)}
                >
                  {lockedRoomId === roomId ? '문 열기' : '문 잠그기'}
                </Button>
              )}
            </div>
            {room.kind === 'shared' ? (
              <p className="text-body-sm text-ink-muted">
                공유방에서는 모두와 이야기할 수 있어요. 카드는 개인방에만 놓여 있어요.
              </p>
            ) : cardsHere.length === 0 ? (
              <p className="text-body-sm text-ink-muted">이 방에는 남은 카드가 없어요.</p>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {cardsHere.map((c) => (
                  <CardSlot
                    key={c.id}
                    cost={c.cost}
                    important={c.important}
                    affordable={tokens >= c.cost}
                    onTake={() => takeCard(c)}
                  />
                ))}
              </div>
            )}
          </section>

          <aside className="flex flex-col gap-4">
            <Card className="flex items-center justify-between p-5">
              <span className="text-body-sm text-ink-muted">남은 토큰</span>
              <span className="font-mono text-title text-ink">
                {tokens}
                <span className="text-body text-ink-muted">/{TOKENS_PER_ROUND}</span>
              </span>
            </Card>
            <div className="flex flex-col gap-3">
              <h2 className="text-heading">내 카드</h2>
              {myCards.length === 0 ? (
                <p className="text-body-sm text-ink-muted">
                  방에서 카드를 가져오면 여기에 보여요. 남은 토큰은 다음 턴으로 넘어가지 않아요.
                </p>
              ) : (
                myCards.map((c) => {
                  const shared = sharedIds.includes(c.id);
                  return (
                    <ClueCard
                      key={c.id}
                      code={c.code}
                      title={c.title}
                      visibility={shared ? 'public' : 'private'}
                    >
                      {c.body}
                      <div className="mt-3">
                        {shared ? (
                          <Badge tone="success" dot>
                            공유 카드판에 올림
                          </Badge>
                        ) : (
                          <Button size="sm" onClick={() => setSharedIds((s) => [...s, c.id])}>
                            공유 카드판에 올리기
                          </Button>
                        )}
                      </div>
                    </ClueCard>
                  );
                })
              )}
            </div>
          </aside>
        </div>
      </main>
    </>
  );
}
