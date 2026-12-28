import { createBrowserClient } from '@supabase/ssr';
import { supabasePublishableKey, supabaseUrl } from './env';

/** 클라이언트 컴포넌트에서 쓰는 Supabase 클라이언트 */
export function createClient() {
  return createBrowserClient(supabaseUrl, supabasePublishableKey);
}
