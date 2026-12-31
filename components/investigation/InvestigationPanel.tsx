'use client';

import Image from 'next/image';
import { useState } from 'react';
import {
  answerTrade,
  drawClue,
  investigationErrorMessage,
  lockPlace,
  moveToPlace,
  proposeTrade,
  showClue,
  unlockPlace,
} from '@/apis/investigation';
import { Button, ButtonLink, Modal, Portrait } from '@/components/common';
import { ClueTile } from '@/components/investigation/ClueTile';
import { FloorPlan } from '@/components/investigation/FloorPlan';
import { InvestigationBar } from '@/components/investigation/InvestigationBar';
import { PersonSeat } from '@/components/investigation/PersonSeat';
import { PlaceScene } from '@/components/investigation/PlaceScene';
import { TokenClueTile } from '@/components/investigation/TokenClueTile';
import { TradeModal } from '@/components/investigation/TradeModal';
import { TradeNotice } from '@/components/investigation/TradeNotice';
import { Notebook } from '@/components/notebook/Notebook';
import { useInvestigationMutation } from '@/hooks/useInvestigationMutation';
import { useInvestigationQuery } from '@/hooks/useInvestigationQuery';
import { useRemainingSeconds } from '@/hooks/useRemainingSeconds';
import { useRoomPlayersQuery } from '@/hooks/useRoomPlayersQuery';
import type { Clue, Round } from '@/types';
import { getPhase, phaseHref } from '@/utils/game';
import { withAnd } from '@/utils/korean';

export interface InvestigationPanelProps {
  code: string;
  roomId: string;
  myId: string;
  round: Round;
}

/** 카드가 적어도 이만큼의 자리는 보여준다 */
const HAND_SLOTS = 6;
const portraitStyles = 'bg-portrait! text-on-paper!';

/** 지금 열려 있는 창 */
type OpenModal =
  | { type: 'clue'; clue: Clue }
  | { type: 'leave' }
  | { type: 'trade'; partnerId: string }
  | { type: 'show'; partnerId: string };

/** 조사 화면의 도면·방·카드·거래. 규칙은 DB 함수가 검사하고 여기서는 보여주기만 한다. */
export function InvestigationPanel({ code, roomId, myId, round }: InvestigationPanelProps) {
  const { phase, next } = getPhase(round === 1 ? 'investigation-1' : 'investigation-2');
  const { data: game, dataUpdatedAt } = useInvestigationQuery(code);
  const { data: players = [] } = useRoomPlayersQuery(code, roomId);
  const [modal, setModal] = useState<OpenModal | null>(null);

  const move = useInvestigationMutation(moveToPlace);
  const lock = useInvestigationMutation(lockPlace);
  const unlock = useInvestigationMutation(unlockPlace);
  const draw = useInvestigationMutation(drawClue);
  const show = useInvestigationMutation(showClue);
  const propose = useInvestigationMutation(proposeTrade);
  const answer = useInvestigationMutation(answerTrade);

  const clockOffset = game ? Date.parse(game.now) - dataUpdatedAt : 0;
  const here = game?.places.find((p) => p.id === game.placeId);
  const remaining = useRemainingSeconds(game?.endsAt ?? null, clockOffset);
  const lockRemaining = useRemainingSeconds(here?.lockedUntil ?? null, clockOffset);

  if (!game || !here || game.round !== round) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-2 px-6">
        <h1 className="text-title">{phase.label}</h1>
        <p className="text-body text-ink-muted">
          {game && game.round > round
            ? '이미 끝난 조사예요.'
            : '아직 시작하지 않았어요. 시작하면 바로 열려요.'}
        </p>
      </main>
    );
  }

  const nameOf = (userId: string) =>
    players.find((p) => p.user_id === userId)?.nickname ?? '나간 사람';

  const otherPlayers = players
    .filter((p) => p.user_id !== myId)
    .map((p) => ({ id: p.user_id, name: p.nickname }));

  const closed = remaining === 0;
  const actions = [move, lock, unlock, draw, show, propose, answer];
  const pending = actions.some((a) => a.isPending);
  const disabled = closed || pending;
  // 가장 최근에 한 행동이 실패했을 때만 이유를 보여준다.
  const latest = actions.reduce((a, b) => (b.submittedAt > a.submittedAt ? b : a));
  const error = latest.isError ? investigationErrorMessage(latest.error) : undefined;

  const others = game.people.filter((p) => p.userId !== myId);
  // 창을 연 뒤에 상대가 나가면 창도 닫힌다.
  const partner = modal && 'partnerId' in modal && others.find((p) => p.userId === modal.partnerId);
  const hall = game.places.find((p) => p.isHall);
  const trade = game.trade;

  return (
    <>
      <InvestigationBar label={phase.label} remaining={remaining} tokens={game.tokens} />

      <main className="grid flex-1 gap-6 px-6 py-6 md:grid-cols-[minmax(0,1fr)_auto] md:gap-3 md:px-4 lg:grid-cols-[minmax(0,1fr)_320px_auto] lg:max-xl:has-[>.notebook-open]:grid-cols-[minmax(0,1fr)_auto] xl:gap-5 xl:px-6 xl:has-[>.notebook-open]:grid-cols-[minmax(0,1fr)_296px_auto] lg:max-xl:[&>.notebook-open]:[grid-area:1/2/3/3]">
        <div className="flex min-w-0 flex-col gap-6">
          {here.isHall ? (
            <FloorPlan
              places={game.places}
              imagePath={game.planImagePath}
              disabled={disabled}
              onEnter={(placeId) => move.mutate({ code, placeId })}
            >
              <ul className="flex flex-1 flex-wrap content-center justify-center gap-x-2 gap-y-1">
                {game.people.map((p) => (
                  <li key={p.userId}>
                    <PersonSeat
                      name={p.userId === myId ? '나' : p.nickname}
                      isMe={p.userId === myId}
                      tradingWith={p.tradingWith ? nameOf(p.tradingWith) : undefined}
                    />
                  </li>
                ))}
              </ul>
            </FloorPlan>
          ) : (
            <>
              <PlaceScene
                place={here}
                lockRemaining={lockRemaining}
                disabled={disabled}
                onLeave={() => setModal({ type: 'leave' })}
                onLock={() => lock.mutate({ code })}
                onUnlock={() => unlock.mutate({ code })}
              />
              <div className="flex flex-wrap gap-8">
                <section className="flex flex-col gap-3">
                  <h2 className="text-body font-medium">공용 단서</h2>
                  <div className="flex flex-wrap gap-2">
                    {game.sharedClues.map((clue) => (
                      <ClueTile
                        key={clue.id}
                        clue={clue}
                        onClick={() => setModal({ type: 'clue', clue })}
                      />
                    ))}
                    {game.sharedClues.length === 0 && (
                      <p className="text-body-sm text-ink-muted">눈에 띄는 것이 없어요.</p>
                    )}
                  </div>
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
          )}
          <p role="alert" className="min-h-6 text-body-sm text-warning">
            {closed ? '조사 시간이 끝났어요' : !modal && error}
          </p>
        </div>

        <aside className="flex min-w-0 flex-col gap-6 md:max-lg:col-start-1">
          {trade && (
            <TradeNotice
              trade={trade}
              sent={trade.fromUserId === myId}
              partnerName={nameOf(trade.fromUserId === myId ? trade.toUserId : trade.fromUserId)}
              disabled={disabled}
              onAnswer={(accept) => answer.mutate({ code, tradeId: trade.id, accept })}
            />
          )}

          <section className="flex flex-col gap-3 rounded-lg bg-surface p-4">
            <h2 className="text-body font-medium">{here.name}에 있는 사람</h2>
            <ul className="flex flex-col gap-2">
              <li className="flex items-center gap-3 rounded-md bg-accent-soft p-2">
                <Portrait name={nameOf(myId)} shape="avatar" className={portraitStyles} />
                <span className="text-body-sm">나</span>
              </li>
              {others.map((p) => (
                <li key={p.userId} className="flex flex-col gap-2 rounded-md bg-bg p-2">
                  <div className="flex items-center gap-3">
                    <Portrait name={p.nickname} shape="avatar" className={portraitStyles} />
                    <span className="min-w-0 flex-1 truncate text-body-sm">{p.nickname}</span>
                    {p.tradingWith && (
                      <span className="text-caption text-accent-text">
                        {withAnd(nameOf(p.tradingWith))} 거래 중
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      size="sm"
                      variant="soft"
                      disabled={disabled || trade !== null || p.tradingWith !== null}
                      onClick={() => setModal({ type: 'trade', partnerId: p.userId })}
                    >
                      거래
                    </Button>
                    <Button
                      size="sm"
                      variant="soft"
                      disabled={disabled || game.myClues.length === 0}
                      onClick={() => setModal({ type: 'show', partnerId: p.userId })}
                    >
                      카드 보여주기
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="flex flex-col gap-3 rounded-lg bg-surface p-4">
            <h2 className="text-body font-medium">내 카드 {game.myClues.length}장</h2>
            <div className="grid grid-cols-3 gap-2">
              {game.myClues.map((clue) => (
                <ClueTile
                  key={clue.id}
                  clue={clue}
                  className="w-full!"
                  onClick={() => setModal({ type: 'clue', clue })}
                />
              ))}
              {Array.from({ length: Math.max(0, HAND_SLOTS - game.myClues.length) }, (_, i) => (
                <span key={i} aria-hidden className="aspect-[3/4] rounded-md bg-surface-raised" />
              ))}
            </div>
          </section>

          {game.shownToMe.length > 0 && (
            <section className="flex flex-col gap-3 rounded-lg bg-surface p-4">
              <h2 className="text-body font-medium">나에게 보여준 카드</h2>
              <div className="flex flex-wrap gap-2">
                {game.shownToMe.map((clue) => (
                  <ClueTile
                    key={clue.id}
                    clue={clue}
                    note={nameOf(clue.shownBy)}
                    onClick={() => setModal({ type: 'clue', clue })}
                  />
                ))}
              </div>
            </section>
          )}

          {/* TODO: 단계 넘기기가 DB와 연결되면 자동으로 이동하고 이 링크는 지운다. */}
          {next && (
            <ButtonLink href={phaseHref(code, next)} size="sm" variant="ghost">
              다음: {next.label}
            </ButtonLink>
          )}
        </aside>
        <Notebook
          roomId={roomId}
          phase={round === 1 ? 'investigation-1' : 'investigation-2'}
          people={otherPlayers}
        />
      </main>

      {modal?.type === 'clue' && (
        <Modal title={modal.clue.title} onClose={() => setModal(null)}>
          {modal.clue.imagePath && (
            <div className="relative h-56 w-full shrink-0">
              <Image
                src={modal.clue.imagePath}
                alt=""
                fill
                unoptimized
                className="object-contain"
              />
            </div>
          )}
          <p className="text-body whitespace-pre-line text-ink">{modal.clue.body}</p>
          <Button variant="soft" onClick={() => setModal(null)}>
            닫기
          </Button>
        </Modal>
      )}

      {modal?.type === 'leave' && !here.isHall && hall && (
        <Modal title="문을 열고 나가시겠습니까?" onClose={() => setModal(null)}>
          {(here.lockedUntil !== null || trade) && (
            <div className="flex flex-col gap-1 text-body-sm text-ink-muted">
              {here.lockedUntil !== null && <p>문이 현재 잠겨 있습니다. 나가면 잠금이 풀립니다.</p>}
              {trade && <p>답을 기다리는 거래는 취소됩니다.</p>}
            </div>
          )}
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setModal(null)}>
              취소
            </Button>
            <Button
              variant="primary"
              disabled={disabled}
              onClick={() => {
                move.mutate({ code, placeId: hall.id });
                setModal(null);
              }}
            >
              나가기
            </Button>
          </div>
        </Modal>
      )}

      {modal?.type === 'show' && partner && (
        <Modal
          title={`${partner.nickname}에게 보여줄 카드`}
          onClose={() => setModal(null)}
          className="max-w-xl!"
        >
          <p className="text-body-sm text-ink-muted">
            카드는 그대로 내 것이고, {partner.nickname}만 내용을 봐요.
          </p>
          <div className="flex flex-wrap gap-2">
            {game.myClues.map((clue) => (
              <ClueTile
                key={clue.id}
                clue={clue}
                onClick={() => {
                  show.mutate({ code, clueId: clue.id, toUserId: partner.userId });
                  setModal(null);
                }}
              />
            ))}
          </div>
          <Button variant="ghost" onClick={() => setModal(null)}>
            취소
          </Button>
        </Modal>
      )}

      {modal?.type === 'trade' && partner && (
        <TradeModal
          partnerName={partner.nickname}
          myClues={game.myClues}
          myTokens={game.tokens}
          partnerClues={game.shownToMe.filter((c) => c.tradable && c.shownBy === partner.userId)}
          pending={disabled}
          error={latest === propose ? error : undefined}
          onPropose={(give, take) =>
            propose.mutate(
              { code, toUserId: partner.userId, give, take },
              { onSuccess: () => setModal(null) },
            )
          }
          onClose={() => setModal(null)}
        />
      )}
    </>
  );
}
