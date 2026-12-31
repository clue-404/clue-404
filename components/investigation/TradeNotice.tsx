'use client';

import { Button } from '@/components/common';
import { useInvestigation } from '@/hooks/useInvestigation';
import type { Trade } from '@/types';

function describe(clues: Trade['giveClues'], tokens: number) {
  const parts = clues.map((c) => `'${c.title}'`);
  if (tokens > 0) parts.push(`토큰 ${tokens}개`);
  return parts.length > 0 ? parts.join(', ') : '없음';
}

/** 답을 기다리는 거래. 받은 사람은 답하고, 보낸 사람은 거둘 수 있다. */
export function TradeNotice() {
  const { code, myId, game, disabled, nameOf, answer } = useInvestigation();
  const { trade } = game;
  if (!trade) return null;

  const sent = trade.fromUserId === myId;
  const partnerName = nameOf(sent ? trade.toUserId : trade.fromUserId);
  const onAnswer = (accept: boolean) => answer.mutate({ code, tradeId: trade.id, accept });
  // give와 take는 제안한 사람 기준이다. 보는 사람 기준으로 바꿔서 보여준다.
  const give = describe(trade.giveClues, trade.giveTokens);
  const take = describe(trade.takeClues, trade.takeTokens);
  return (
    <section aria-live="polite" className="flex flex-col gap-3 rounded-lg bg-accent-soft p-4">
      <h2 className="text-body font-medium">
        {sent ? `${partnerName}의 답을 기다리고 있어요` : `${partnerName}의 거래 제안`}
      </h2>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-body-sm">
        <dt className="text-accent-text">내가 줄 것</dt>
        <dd>{sent ? give : take}</dd>
        <dt className="text-accent-text">내가 받을 것</dt>
        <dd>{sent ? take : give}</dd>
      </dl>
      {sent ? (
        <Button size="sm" variant="soft" disabled={disabled} onClick={() => onAnswer(false)}>
          제안 거두기
        </Button>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <Button size="sm" variant="soft" disabled={disabled} onClick={() => onAnswer(false)}>
            거절
          </Button>
          <Button size="sm" variant="primary" disabled={disabled} onClick={() => onAnswer(true)}>
            거래하기
          </Button>
        </div>
      )}
    </section>
  );
}
