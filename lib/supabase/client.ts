import { createBrowserClient } from '@supabase/ssr';
import type { Database } from '@/types';
import { supabasePublishableKey, supabaseUrl } from './env';

/** 클라이언트 컴포넌트에서 쓰는 Supabase 클라이언트 */
export function createClient() {
  return createBrowserClient<Database>(supabaseUrl, supabasePublishableKey, {
    // 다른 탭을 보는 동안 브라우저가 타이머를 늦춰 Realtime 연결이 끊기지 않게 한다.
    realtime: { worker: true },
  });
}
