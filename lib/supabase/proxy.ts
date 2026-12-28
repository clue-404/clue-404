import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { supabasePublishableKey, supabaseUrl } from './env';

/** 요청마다 로그인 세션을 확인하고, 만료됐으면 갱신한 쿠키를 응답에 실어 보낸다. */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        // 인증 쿠키가 담긴 응답이 CDN에 캐시되지 않도록 한다.
        Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  // createServerClient와 이 호출 사이에 다른 코드를 넣지 않는다. 세션 갱신이 여기서 일어난다.
  await supabase.auth.getClaims();

  return response;
}
