import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { connection } from 'next/server';
import type { Database } from '@/types';
import { supabasePublishableKey, supabaseUrl } from './env';

/** 서버 컴포넌트, Server Action, Route Handler에서 쓰는 Supabase 클라이언트. 요청마다 새로 만든다. */
export async function createClient() {
  // Supabase 인증이 내부에서 Date.now()를 읽는다. 미리 렌더링하지 말고 요청 때 실행하게 한다.
  await connection();
  const cookieStore = await cookies();

  return createServerClient<Database>(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // 서버 컴포넌트에서는 쿠키를 쓸 수 없다. 세션 갱신은 proxy.ts가 맡는다.
        }
      },
    },
  });
}
