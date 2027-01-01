'use client';

import { Button } from '@/components/common';
import { FloorPlan } from '@/components/investigation/FloorPlan';
import { OpenableClue } from '@/components/investigation/OpenableClue';
import { PersonSeat } from '@/components/investigation/PersonSeat';
import { PlaceScene } from '@/components/investigation/PlaceScene';
import { TokenClueTile } from '@/components/investigation/TokenClueTile';
import { useOpenAlbum } from '@/hooks/useAlbum';
import { useInvestigation } from '@/hooks/useInvestigation';

/** 지금 있는 곳. 중앙홀이면 도면을, 방이면 방 안과 놓인 단서를 보여준다. */
export function CurrentPlace() {
  const { code, myId, game, here, disabled, nameOf, move, take, draw } = useInvestigation();
  const openAlbum = useOpenAlbum();

  if (here.isHall) {
    return (
      <FloorPlan
        places={game.places}
        imagePath={game.planImagePath}
        disabled={disabled}
        onEnter={(placeId) => move.mutate({ code, placeId })}
      >
        <ul className="flex flex-1 flex-wrap content-center justify-center gap-x-2 gap-y-1">
          {game.people.map((p) => {
            const isMe = p.userId === myId;
            const seat = (
              <PersonSeat
                name={isMe ? '나' : p.nickname}
                isMe={isMe}
                tradingWith={p.tradingWith ? nameOf(p.tradingWith) : undefined}
              />
            );
            return (
              <li key={p.userId}>
                {isMe ? (
                  seat
                ) : (
                  <button
                    type="button"
                    title={`${p.nickname}의 사진첩 보기`}
                    onClick={() => openAlbum(p.userId)}
                    className="rounded-md hover:brightness-110"
                  >
                    {seat}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </FloorPlan>
    );
  }

  return (
    <>
      <PlaceScene />
      <div className="flex flex-wrap gap-8">
        <section className="flex flex-col gap-3">
          <h2 className="text-body font-medium">공용 단서</h2>
          <div className="flex flex-wrap gap-2">
            {game.sharedClues.map((clue) => {
              const taken = game.myClues.some((c) => c.id === clue.id);
              return (
                <div key={clue.id} className="flex flex-col gap-2">
                  <OpenableClue clue={clue} />
                  <Button
                    size="sm"
                    variant="soft"
                    aria-label={`${clue.title} ${taken ? '가져감' : '가져가기'}`}
                    disabled={disabled || taken}
                    onClick={() => take.mutate({ code, clueId: clue.id })}
                  >
                    {taken ? '가져감' : '가져가기'}
                  </Button>
                </div>
              );
            })}
            {game.sharedClues.length === 0 && (
              <p className="text-body-sm text-ink-muted">눈에 띄는 것이 없어요.</p>
            )}
          </div>
          {game.sharedClues.length > 0 && (
            <p className="text-body-sm text-ink-muted">누구나 한 장씩 가져갈 수 있어요.</p>
          )}
        </section>
        <section className="flex flex-col gap-3">
          <h2 className="text-body font-medium">토큰 단서</h2>
          <div className="flex flex-wrap gap-2">
            {game.tokenClues.map((clue) => (
              <TokenClueTile
                key={clue.id}
                clue={clue}
                canDraw={game.drawsLeft > 0}
                disabled={disabled}
                onDraw={() => draw.mutate({ code, clueId: clue.id })}
              />
            ))}
            {game.tokenClues.length === 0 && (
              <p className="text-body-sm text-ink-muted">뽑을 카드가 없어요.</p>
            )}
          </div>
          {game.tokenClues.length > 0 && game.drawsLeft === 0 && (
            <p className="text-body-sm text-ink-muted">
              이번 조사에서는 이곳의 카드를 더 뽑을 수 없어요.
            </p>
          )}
        </section>
      </div>
    </>
  );
}
