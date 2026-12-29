import type { User } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/client';

/**
 * 로그인된 사용자를 돌려준다. 세션이 없으면 익명 사용자로 로그인한다.
 * 이미 로그인돼 있으면 새 사용자를 만들지 않는다.
 */
export async function ensureSession(): Promise<User> {
  const supabase = createClient();

  // getUser는 Auth 서버에 확인하므로, 쿠키에 남은 세션이 실제로 유효한지까지 본다.
  const { data } = await supabase.auth.getUser();
  if (data.user) return data.user;

  const { data: signedIn, error } = await supabase.auth.signInAnonymously();
  if (error) throw error;
  if (!signedIn.user) throw new Error('익명 로그인 결과에 사용자가 없다');
  return signedIn.user;
}
