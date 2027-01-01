'use client';

import { useState } from 'react';
import { Button, Modal } from '@/components/common';
import { ClueTile } from '@/components/investigation/ClueTile';
import { TradeSide } from '@/components/investigation/TradeSide';
import type { Clue, TradeOffer } from '@/types';
import { withAnd } from '@/utils/korean';

/** 상대가 토큰을 몇 개 가졌는지는 알 수 없어서 넉넉하게 둔다. 모자라면 상대가 받아들일 수 없다. */
const MAX_TAKE_TOKENS = 99;

export interface TradeModalProps {
  partnerName: string;
  myClues: Clue[];
  myTokens: number;
  /** 상대가 나에게 보여줬거나 모두에게 공개한 카드 */
  partnerClues: Clue[];
  pending: boolean;
  error?: string;
  onPropose: (give: TradeOffer, take: TradeOffer) => void;
  onClose: () => void;
}

const toggle = (ids: string[], id: string) =>
  ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id];

/** 줄 것과 받을 것을 골라 거래를 제안하는 창 */
export function TradeModal({
  partnerName,
  myClues,
  myTokens,
  partnerClues,
  pending,
  error,
  onPropose,
  onClose,
}: TradeModalProps) {
  const [give, setGive] = useState<TradeOffer>({ clueIds: [], tokens: 0 });
  const [take, setTake] = useState<TradeOffer>({ clueIds: [], tokens: 0 });

  const isEmpty = (offer: TradeOffer) => offer.clueIds.length === 0 && offer.tokens === 0;

  return (
    <Modal title={`${withAnd(partnerName)} 거래`} onClose={onClose} className="max-w-3xl!">
      <div className="grid gap-3 sm:grid-cols-2">
        <TradeSide
          title="내가 줄 것"
          tokens={give.tokens}
          maxTokens={myTokens}
          onTokensChange={(tokens) => setGive({ ...give, tokens })}
        >
          {myClues.length === 0 && (
            <p className="text-body-sm text-ink-muted">
              거래할 카드가 없어요. 공용 단서는 누구나 가질 수 있어 거래하지 않아요.
            </p>
          )}
          {myClues.map((clue) => (
            <ClueTile
              key={clue.id}
              clue={clue}
              selected={give.clueIds.includes(clue.id)}
              onClick={() => setGive({ ...give, clueIds: toggle(give.clueIds, clue.id) })}
            />
          ))}
        </TradeSide>
        <TradeSide
          title="내가 받을 것"
          tokens={take.tokens}
          maxTokens={MAX_TAKE_TOKENS}
          onTokensChange={(tokens) => setTake({ ...take, tokens })}
        >
          {partnerClues.length === 0 && (
            <p className="text-body-sm text-ink-muted">
              {partnerName}의 카드를 받으려면 먼저 보여 달라고 해요. 모두에게 공개한 카드는 바로
              고를 수 있어요.
            </p>
          )}
          {partnerClues.map((clue) => (
            <ClueTile
              key={clue.id}
              clue={clue}
              selected={take.clueIds.includes(clue.id)}
              onClick={() => setTake({ ...take, clueIds: toggle(take.clueIds, clue.id) })}
            />
          ))}
        </TradeSide>
      </div>
      <p className="text-body-sm text-ink-muted">넘긴 카드는 내 손에서 사라집니다.</p>
      {error && (
        <p role="alert" className="text-body-sm text-warning">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={onClose}>
          취소
        </Button>
        <Button
          variant="primary"
          disabled={pending || (isEmpty(give) && isEmpty(take))}
          onClick={() => onPropose(give, take)}
        >
          {partnerName}에게 제안
        </Button>
      </div>
    </Modal>
  );
}
