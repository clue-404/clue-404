import type { SupabaseClient } from '@supabase/supabase-js';
import { ensureSession } from '@/apis/auth';
import { createClient } from '@/lib/supabase/client';
import type { Database } from '@/types';

type Client = SupabaseClient<Database>;

/** DB 함수가 실패 이유로 보내는 코드 */
export type RoomErrorCode =
  | 'not_signed_in'
  | 'invalid_nickname'
  | 'scenario_not_found'
  | 'room_code_exhausted'
  | 'room_not_found'
  | 'room_started'
  | 'room_full';

/** 방을 만들고 방장으로 참가한다. 만들어진 방 코드를 돌려준다. */
export async function createRoom({
  scenarioId,
  nickname,
}: {
  scenarioId: string;
  nickname: string;
}) {
  await ensureSession();
  const { data, error } = await createClient().rpc('create_room', {
    p_scenario_id: scenarioId,
    p_nickname: nickname,
  });
  if (error) throw error;
  return data;
}

/** 방 코드로 참가한다. 이미 참가한 방이면 그대로 들어간다. 방 코드를 돌려준다. */
export async function joinRoom({ code, nickname }: { code: string; nickname: string }) {
  await ensureSession();
  const { data, error } = await createClient().rpc('join_room', {
    p_code: code,
    p_nickname: nickname,
  });
  if (error) throw error;
  return data;
}

/** 방 정보. 참가하지 않은 방이면 RLS 때문에 null이 온다. */
export async function getRoom(supabase: Client, code: string) {
  const { data, error } = await supabase
    .from('rooms')
    .select('id, code, status, host_id, scenario:scenarios (id, title, max_players)')
    .eq('code', code)
    .maybeSingle();
  if (error) throw error;
  return data;
}

/** 방 참가자 목록. 들어온 순서대로. */
export async function getRoomPlayers(supabase: Client, roomId: string) {
  const { data, error } = await supabase
    .from('room_players')
    .select('user_id, nickname, is_host, joined_at')
    .eq('room_id', roomId)
    .order('joined_at');
  if (error) throw error;
  return data;
}

export type RoomPlayer = Awaited<ReturnType<typeof getRoomPlayers>>[number];
