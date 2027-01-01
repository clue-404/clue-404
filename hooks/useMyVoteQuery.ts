import { useQuery } from '@tanstack/react-query';
import { getMyVote } from '@/apis/votes';
import { createClient } from '@/lib/supabase/client';

export const myVoteQueryKey = (code: string) => ['rooms', code, 'my-vote'] as const;

/** 내가 지목한 인물. 첫 데이터는 서버에서 미리 받아 둔다(app/rooms/[code]/vote/page.tsx). */
export function useMyVoteQuery(code: string, roomId: string) {
  return useQuery({
    queryKey: myVoteQueryKey(code),
    queryFn: () => getMyVote(createClient(), roomId),
  });
}
