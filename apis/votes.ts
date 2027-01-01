import type { SupabaseClient } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/client';
import type { Database, RoomResult } from '@/types';

type Client = SupabaseClient<Database>;

/** 범인을 지목한다. 한 번 내면 다시 낼 수 없다. */
export async function submitVote({ code, characterId }: { code: string; characterId: string }) {
  const { error } = await createClient().rpc('submit_vote', {
    p_code: code,
    p_character_id: characterId,
  });
  if (error) throw error;
}

/** 이 방에서 내가 지목한 인물. 아직 안 냈으면 null. 다른 사람의 표는 RLS 때문에 오지 않는다. */
export async function getMyVote(supabase: Client, roomId: string) {
  const { data, error } = await supabase
    .from('votes')
    .select('character_id')
    .eq('room_id', roomId)
    .maybeSingle();
  if (error) throw error;
  return data?.character_id ?? null;
}

/**
 * 진상 공개 내용(범인, 진상, 인물별 득표수). 아직 모두 지목하지 않았으면 null.
 * 누가 누구를 골랐는지는 오지 않는다.
 */
export async function getRoomResult(supabase: Client, code: string): Promise<RoomResult | null> {
  const { data, error } = await supabase.rpc('get_room_result', { p_code: code });
  if (error) {
    if (error.message === 'result_not_ready') return null;
    throw error;
  }
  const result = data as {
    culprit_character_id: string;
    truth: string[];
    votes: RoomResult['votes'];
  };
  return { culpritId: result.culprit_character_id, truth: result.truth, votes: result.votes };
}
