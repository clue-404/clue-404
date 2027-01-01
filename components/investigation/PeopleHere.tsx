'use client';

import { useState } from 'react';
import { Button, Modal, Portrait } from '@/components/common';
import { ClueTile } from '@/components/investigation/ClueTile';
import { TradeModal } from '@/components/investigation/TradeModal';
import { useOpenAlbum } from '@/hooks/useAlbum';
import { useAlbumQuery } from '@/hooks/useAlbumQuery';
import { useInvestigation } from '@/hooks/useInvestigation';
import { withAnd } from '@/utils/korean';

const portraitStyles = 'bg-portrait! text-on-paper!';

/** 같은 장소에 있는 사람. 거래를 제안하거나 카드를 보여준다. */
export function PeopleHere() {
  const { code, myId, game, here, others, disabled, proposeError, nameOf, show, propose } =
    useInvestigation();
  const [modal, setModal] = useState<{ type: 'trade' | 'show'; partnerId: string } | null>(null);
  const openAlbum = useOpenAlbum();
  const close = () => setModal(null);
  // 창을 연 뒤에 상대가 나가면 창도 닫힌다.
  const partner = modal && others.find((p) => p.userId === modal.partnerId);
  const { data: album } = useAlbumQuery(code, modal?.type === 'trade' ? modal.partnerId : null);
  const shown = game.shownToMe.filter((c) => c.tradable && c.shownBy === partner?.userId);
  // 나에게 보여줬거나 모두에게 공개한 카드를 달라고 할 수 있다.
  const requestable = [
    ...shown,
    ...(album?.publicClues ?? []).filter((c) => c.requestable && !shown.some((s) => s.id === c.id)),
  ];

  return (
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
              <button
                type="button"
                aria-label={`${p.nickname} 사진첩`}
                onClick={() => openAlbum(p.userId)}
                className="flex min-h-9 min-w-0 flex-1 items-center gap-3 rounded-md text-left hover:brightness-110"
              >
                <Portrait name={p.nickname} shape="avatar" className={portraitStyles} />
                <span className="min-w-0 flex-1 truncate text-body-sm">{p.nickname}</span>
                <span className="rounded-md bg-surface-raised px-2.5 py-1.5 text-caption text-ink">
                  사진첩
                </span>
              </button>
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
                disabled={disabled || game.trade !== null || p.tradingWith !== null}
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
            <p role="status" className="text-caption text-ink-muted empty:hidden">
              {show.isSuccess &&
                show.variables.toUserId === p.userId &&
                `'${game.myClues.find((c) => c.id === show.variables.clueId)?.title ?? ''}' 카드를 보여줬어요.`}
            </p>
          </li>
        ))}
      </ul>

      {modal && !partner && (
        <p role="status" className="text-body-sm text-accent-text">
          {nameOf(modal.partnerId)}님이 자리를 떠나 창이 닫혔어요. 보낸 것은 없어요.
        </p>
      )}
      {modal?.type === 'show' && partner && (
        <Modal title={`${partner.nickname}에게 보여줄 카드`} onClose={close} className="max-w-xl!">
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
                  close();
                }}
              />
            ))}
          </div>
          <Button variant="ghost" onClick={close}>
            취소
          </Button>
        </Modal>
      )}

      {modal?.type === 'trade' && partner && (
        <TradeModal
          partnerName={partner.nickname}
          myClues={game.myClues.filter((c) => !c.isShared)}
          myTokens={game.tokens}
          partnerClues={requestable}
          pending={disabled}
          error={proposeError}
          onPropose={(give, take) =>
            propose.mutate({ code, toUserId: partner.userId, give, take }, { onSuccess: close })
          }
          onClose={close}
        />
      )}
    </section>
  );
}
