import type { SupabaseClient } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/client';
import type { Database, Investigation, TradeOffer } from '@/types';

type Client = SupabaseClient<Database>;

/** DB 함수가 실패 이유로 보내는 코드 */
export type InvestigationErrorCode =
  | 'not_signed_in'
  | 'room_not_found'
  | 'investigation_closed'
  | 'place_not_found'
  | 'place_locked'
  | 'hall_cannot_be_locked'
  | 'already_locked'
  | 'recently_unlocked'
  | 'clue_not_found'
  | 'clue_taken'
  | 'place_limit_reached'
  | 'not_enough_tokens'
  | 'clue_not_owned'
  | 'clue_not_shown'
  | 'player_not_here'
  | 'invalid_trade'
  | 'already_trading'
  | 'trade_not_found';

/** 나에게 보이는 조사 상태. 조사가 시작된 적이 없으면 null. */
export async function getInvestigation(supabase: Client, code: string) {
  const { data, error } = await supabase.rpc('get_investigation', { p_code: code });
  if (error) throw error;
  // DB 함수가 jsonb로 돌려줘서 타입이 자동으로 나오지 않는다. 모양은 함수와 같이 고친다.
  return data as unknown as Investigation | null;
}

export async function moveToPlace({ code, placeId }: { code: string; placeId: string }) {
  const { error } = await createClient().rpc('move_to_place', {
    p_code: code,
    p_place_id: placeId,
  });
  if (error) throw error;
}

/** 지금 있는 장소의 문을 잠근다. 정해진 시간이 지나거나 누가 나가면 풀리고, 바로 다시 잠글 수는 없다. */
export async function lockPlace({ code }: { code: string }) {
  const { error } = await createClient().rpc('lock_place', { p_code: code });
  if (error) throw error;
}

export async function unlockPlace({ code }: { code: string }) {
  const { error } = await createClient().rpc('unlock_place', { p_code: code });
  if (error) throw error;
}

/** 공용 단서를 한 장 가져간다. 방에 그대로 남아 다른 사람도 가져갈 수 있다. */
export async function takeSharedClue({ code, clueId }: { code: string; clueId: string }) {
  const { error } = await createClient().rpc('take_shared_clue', {
    p_code: code,
    p_clue_id: clueId,
  });
  if (error) throw error;
}

/** 토큰을 내고 단서를 가져간다. */
export async function drawClue({ code, clueId }: { code: string; clueId: string }) {
  const { error } = await createClient().rpc('draw_clue', { p_code: code, p_clue_id: clueId });
  if (error) throw error;
}

/** 카드를 넘기지 않고 같은 장소에 있는 한 사람에게 보여준다. */
export async function showClue({
  code,
  clueId,
  toUserId,
}: {
  code: string;
  clueId: string;
  toUserId: string;
}) {
  const { error } = await createClient().rpc('show_clue', {
    p_code: code,
    p_clue_id: clueId,
    p_to_user_id: toUserId,
  });
  if (error) throw error;
}

/** 거래를 제안한다. take를 비우면 그냥 주는 것이다. 거래 id를 돌려준다. */
export async function proposeTrade({
  code,
  toUserId,
  give,
  take,
}: {
  code: string;
  toUserId: string;
  give: TradeOffer;
  take: TradeOffer;
}) {
  const { data, error } = await createClient().rpc('propose_trade', {
    p_code: code,
    p_to_user_id: toUserId,
    p_give_clue_ids: give.clueIds,
    p_give_tokens: give.tokens,
    p_take_clue_ids: take.clueIds,
    p_take_tokens: take.tokens,
  });
  if (error) throw error;
  return data;
}

/** 받은 제안에 답한다. 내가 보낸 제안을 거둘 때는 accept를 false로 보낸다. */
export async function answerTrade({
  code,
  tradeId,
  accept,
}: {
  code: string;
  tradeId: string;
  accept: boolean;
}) {
  const { error } = await createClient().rpc('answer_trade', {
    p_code: code,
    p_trade_id: tradeId,
    p_accept: accept,
  });
  if (error) throw error;
}

const INVESTIGATION_ERROR_MESSAGES: Partial<Record<InvestigationErrorCode, string>> = {
  room_not_found: '방을 찾지 못했어요',
  investigation_closed: '지금은 조사 시간이 아니에요',
  place_not_found: '갈 수 없는 곳이에요',
  place_locked: '문이 잠겨 있어요',
  hall_cannot_be_locked: '중앙홀은 잠글 수 없어요',
  already_locked: '이미 잠긴 문이에요',
  recently_unlocked: '방금 풀린 문은 잠시 뒤에 잠글 수 있어요',
  clue_not_found: '여기에 없는 단서예요',
  clue_taken: '다른 사람이 먼저 가져갔어요',
  place_limit_reached: '이번 조사에서는 이곳의 단서를 더 가져갈 수 없어요',
  not_enough_tokens: '토큰이 모자라요',
  clue_not_owned: '내가 가진 카드가 아니에요',
  clue_not_shown: '상대가 보여주거나 공개한 카드만 달라고 할 수 있어요',
  player_not_here: '같은 곳에 있는 사람에게만 할 수 있어요',
  invalid_trade: '주고받을 것을 골라요',
  already_trading: '이미 거래 중이에요',
  trade_not_found: '이미 끝난 거래예요',
};

/** 조사 중 실패를 사용자에게 보여줄 문장으로 바꾼다. */
export function investigationErrorMessage(error: unknown) {
  const { message } = (error ?? {}) as { message?: string };
  return (
    INVESTIGATION_ERROR_MESSAGES[message as InvestigationErrorCode] ??
    '연결하지 못했어요. 잠시 후 다시 시도해요'
  );
}
