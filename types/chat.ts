import type { Database } from './database';

/** 대기실 채팅 메시지 */
export type RoomMessage = Pick<
  Database['public']['Tables']['room_messages']['Row'],
  'id' | 'user_id' | 'nickname' | 'body' | 'created_at'
>;
