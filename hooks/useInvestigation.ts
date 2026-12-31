import { createContext, useContext } from 'react';
import {
  answerTrade,
  drawClue,
  investigationErrorMessage,
  lockPlace,
  moveToPlace,
  proposeTrade,
  showClue,
  takeSharedClue,
  unlockPlace,
} from '@/apis/investigation';
import { useInvestigationMutation } from '@/hooks/useInvestigationMutation';
import { useInvestigationQuery } from '@/hooks/useInvestigationQuery';
import { useRemainingSeconds } from '@/hooks/useRemainingSeconds';
import { useRoomPlayersQuery } from '@/hooks/useRoomPlayersQuery';

export interface InvestigationRoom {
  code: string;
  roomId: string;
  myId: string;
}

/** 조사 상태와 행동을 한곳에 모은다. InvestigationProvider가 부른다. */
export function useInvestigationState({ code, roomId, myId }: InvestigationRoom) {
  const { data: game, dataUpdatedAt } = useInvestigationQuery(code);
  const { data: players = [] } = useRoomPlayersQuery(code, roomId);

  const move = useInvestigationMutation(moveToPlace);
  const lock = useInvestigationMutation(lockPlace);
  const unlock = useInvestigationMutation(unlockPlace);
  const take = useInvestigationMutation(takeSharedClue);
  const draw = useInvestigationMutation(drawClue);
  const show = useInvestigationMutation(showClue);
  const propose = useInvestigationMutation(proposeTrade);
  const answer = useInvestigationMutation(answerTrade);

  const clockOffset = game ? Date.parse(game.now) - dataUpdatedAt : 0;
  const here = game?.places.find((p) => p.id === game.placeId);
  const remaining = useRemainingSeconds(game?.endsAt ?? null, clockOffset);
  const lockRemaining = useRemainingSeconds(here?.lockedUntil ?? null, clockOffset);
  const lockableIn = useRemainingSeconds(here?.lockableAt ?? null, clockOffset);

  if (!game || !here) return null;

  const closed = remaining === 0;
  const actions = [move, lock, unlock, take, draw, show, propose, answer];
  // 가장 최근에 한 행동이 실패했을 때만 이유를 보여준다.
  const latest = actions.reduce((a, b) => (b.submittedAt > a.submittedAt ? b : a));
  const errorOf = (failed: boolean) =>
    failed && latest.isError ? investigationErrorMessage(latest.error) : undefined;

  return {
    code,
    myId,
    game,
    here,
    remaining,
    lockRemaining,
    lockableIn,
    closed,
    /** 지금은 아무 행동도 할 수 없는지 */
    disabled: closed || actions.some((a) => a.isPending),
    /** 거래 제안의 실패는 거래 창이 따로 보여준다. */
    error: errorOf(latest !== propose),
    proposeError: errorOf(latest === propose),
    /** 나를 뺀, 같은 장소에 있는 사람 */
    others: game.people.filter((p) => p.userId !== myId),
    nameOf: (userId: string) => players.find((p) => p.user_id === userId)?.nickname ?? '나간 사람',
    move,
    lock,
    unlock,
    take,
    draw,
    show,
    propose,
    answer,
  };
}

export const InvestigationContext = createContext<ReturnType<typeof useInvestigationState>>(null);

/** 진행 중인 조사의 상태와 행동. InvestigationProvider 안에서만 쓴다. */
export function useInvestigation() {
  const value = useContext(InvestigationContext);
  if (!value) throw new Error('useInvestigation은 InvestigationProvider 안에서만 쓴다');
  return value;
}
