import type { SupabaseClient } from '@supabase/supabase-js';
import { CHAT_PAGE_SIZE } from '@/constants';
import { createClient } from '@/lib/supabase/client';
import type { Database, RoomMessage } from '@/types';

type Client = SupabaseClient<Database>;

export interface RoomMessagePage {
  /** 최신 메시지가 앞에 온다. */
  messages: RoomMessage[];
  /** 이 id보다 앞선 메시지가 더 있을 수 있다. 없으면 null. */
  nextCursor: number | null;
}

/** 방 메시지를 최신순으로 한 묶음 가져온다. before를 주면 그 메시지보다 앞선 것을 가져온다. */
export async function getRoomMessages(
  supabase: Client,
  { roomId, before }: { roomId: string; before: number | null },
): Promise<RoomMessagePage> {
  let query = supabase
    .from('room_messages')
    .select('id, user_id, nickname, body, created_at')
    .eq('room_id', roomId)
    .order('id', { ascending: false })
    .limit(CHAT_PAGE_SIZE);
  if (before !== null) query = query.lt('id', before);

  const { data, error } = await query;
  if (error) throw error;
  return {
    messages: data,
    nextCursor: data.length === CHAT_PAGE_SIZE ? data[data.length - 1].id : null,
  };
}

/** 메시지를 보내고 저장된 메시지를 돌려준다. */
export async function sendMessage({
  code,
  body,
}: {
  code: string;
  body: string;
}): Promise<RoomMessage> {
  const { data, error } = await createClient().rpc('send_message', { p_code: code, p_body: body });
  if (error) throw error;
  return data;
}

/** 메시지 전송 실패를 사용자에게 보여줄 문장으로 바꾼다. */
export function messageErrorMessage(error: unknown) {
  const { message } = (error ?? {}) as { message?: string };
  if (message === 'room_not_found') return '이 방에 참가하고 있지 않아요. 새로고침해 주세요';
  if (message === 'invalid_message') return '메시지는 1~200자로 써요';
  return '보내지 못했어요. 잠시 후 다시 시도해요';
}
