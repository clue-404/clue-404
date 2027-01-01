import { useQuery } from '@tanstack/react-query';
import { getDiscussion } from '@/apis/discussion';
import { createClient } from '@/lib/supabase/client';

export const discussionQueryKey = (code: string) => ['rooms', code, 'discussion'] as const;

/** 지금 토론 상태. 첫 데이터는 서버에서 미리 받아 둔다. */
export function useDiscussionQuery(code: string) {
  return useQuery({
    queryKey: discussionQueryKey(code),
    queryFn: () => getDiscussion(createClient(), code),
    // TODO: 방 실시간 채널(#15)이 합쳐지면 discussion_changed 알림과 endsAt에 맞춰 다시 읽는다.
    refetchInterval: 2000,
  });
}
