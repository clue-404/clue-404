import { createClient } from '@/lib/supabase/client';
import type { PlayerAlbum } from '@/types';

/** 한 참가자의 사진첩. 공개했거나 나에게 보여준 것만 내용이 온다. */
export async function getPlayerAlbum(code: string, userId: string) {
  const { data, error } = await createClient().rpc('get_player_album', {
    p_code: code,
    p_user_id: userId,
  });
  if (error) throw error;
  // DB 함수가 jsonb로 돌려줘서 타입이 자동으로 나오지 않는다. 모양은 함수와 같이 고친다.
  return data as unknown as PlayerAlbum;
}
