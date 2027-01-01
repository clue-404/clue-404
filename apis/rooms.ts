import type { SupabaseClient } from '@supabase/supabase-js';
import { ensureSession } from '@/apis/auth';
import { createClient } from '@/lib/supabase/client';
import type { Database, PhaseKey, RoomPhase } from '@/types';

type Client = SupabaseClient<Database>;

/** DB 함수가 실패 이유로 보내는 코드 */
export type RoomErrorCode =
  | 'not_signed_in'
  | 'invalid_nickname'
  | 'scenario_not_found'
  | 'room_code_exhausted'
  | 'room_not_found'
  | 'room_started'
  | 'room_full'
  | 'character_not_found'
  | 'character_taken'
  | 'room_finished'
  | 'already_voted'
  | 'result_not_ready'
  | 'solution_not_found'
  | 'not_host'
  | 'not_enough_players'
  | 'characters_not_selected'
  | 'scenario_not_ready'
  | 'phase_not_finished'
  | 'no_next_phase'
  | 'not_vote_phase';

/** 방을 만들고 방 코드를 돌려준다. 만든 사람도 방에 들어가 닉네임을 정하고 참가한다. */
export async function createRoom({ scenarioId }: { scenarioId: string }) {
  await ensureSession();
  const { data, error } = await createClient().rpc('create_room', { p_scenario_id: scenarioId });
  if (error) throw error;
  return data;
}

/** 방 코드로 참가한다. 이미 참가한 방이면 닉네임만 바꾼다. 방 코드를 돌려준다. */
export async function joinRoom({ code, nickname }: { code: string; nickname: string }) {
  await ensureSession();
  const { data, error } = await createClient().rpc('join_room', {
    p_code: code,
    p_nickname: nickname,
  });
  if (error) throw error;
  return data;
}

/** 방에서 나간다. 방장이 나가면 다음 참가자가 방장이 되고, 마지막 사람이 나가면 방이 지워진다. */
export async function leaveRoom({ code }: { code: string }) {
  const { error } = await createClient().rpc('leave_room', { p_code: code });
  if (error) throw error;
}

/** 대기실에서 인물을 고른다. characterId가 null이면 고른 인물을 해제한다. */
export async function selectCharacter({
  code,
  characterId,
}: {
  code: string;
  characterId: string | null;
}) {
  const { error } = await createClient().rpc('select_character', {
    p_code: code,
    p_character_id: characterId ?? undefined,
  });
  if (error) throw error;
}

/** 게임을 시작한다. 방장만 부를 수 있고, 모두 인물을 골라야 한다. */
export async function startGame({ code }: { code: string }) {
  const { error } = await createClient().rpc('start_game', { p_code: code });
  if (error) throw error;
}

/**
 * 다음 단계로 넘긴다. from은 지금 보고 있는 단계다. 넘어간 뒤의 단계를 돌려준다.
 * 방장은 언제든, 다른 참가자는 그 단계가 끝났을 때만 넘길 수 있다.
 */
export async function advancePhase({ code, from }: { code: string; from: PhaseKey }) {
  const { data, error } = await createClient().rpc('advance_phase', { p_code: code, p_from: from });
  if (error) throw error;
  return data as RoomPhase;
}

/** 방 정보. 참가하지 않은 방이면 RLS 때문에 null이 온다. */
export async function getRoom(supabase: Client, code: string) {
  const { data, error } = await supabase
    .from('rooms')
    .select(
      'id, code, status, host_id, phase, phase_ends_at, scenario:scenarios (id, title, max_players)',
    )
    .eq('code', code)
    .maybeSingle();
  if (error) throw error;
  return data;
}

/** 방 참가자 목록. 들어온 순서대로. */
export async function getRoomPlayers(supabase: Client, roomId: string) {
  const { data, error } = await supabase
    .from('room_players')
    .select('user_id, nickname, is_host, joined_at, character_id, voted_at')
    .eq('room_id', roomId)
    .order('joined_at');
  if (error) throw error;
  return data;
}

export type RoomPlayer = Awaited<ReturnType<typeof getRoomPlayers>>[number];

const ROOM_ERROR_MESSAGES: Partial<Record<RoomErrorCode, string>> = {
  invalid_nickname: '닉네임은 2~10자로 정해요',
  scenario_not_found: '시나리오를 찾지 못했어요',
  room_not_found: '그 코드의 방이 없어요. 코드를 다시 확인해요',
  room_started: '이미 게임이 시작된 방이에요',
  room_full: '방 인원이 다 찼어요',
  character_not_found: '고를 수 없는 인물이에요',
  character_taken: '다른 참가자가 먼저 고른 인물이에요',
  room_finished: '이미 끝난 게임이에요',
  already_voted: '이미 범인을 지목했어요',
  not_host: '방장만 시작할 수 있어요',
  not_enough_players: '두 명 이상 모여야 시작할 수 있어요',
  characters_not_selected: '모두 인물을 골라야 시작할 수 있어요',
  scenario_not_ready: '아직 준비되지 않은 이야기예요',
  phase_not_finished: '아직 이 단계가 끝나지 않았어요',
  not_vote_phase: '지금은 범인을 지목하는 단계가 아니에요',
};

/** 방 만들기·참가·인물 선택·범인 지목 실패를 사용자에게 보여줄 문장으로 바꾼다. */
export function roomErrorMessage(error: unknown) {
  const { status, message } = (error ?? {}) as { status?: number; message?: string };
  if (status === 429) return '요청이 너무 많아요. 잠시 후 다시 시도해요';
  return (
    ROOM_ERROR_MESSAGES[message as RoomErrorCode] ?? '연결하지 못했어요. 잠시 후 다시 시도해요'
  );
}
