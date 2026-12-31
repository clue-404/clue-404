import { useQuery } from '@tanstack/react-query';
import { getDashboard } from '@/apis/discussion';
import { createClient } from '@/lib/supabase/client';

export const dashboardQueryKey = (code: string, userId: string) =>
  ['rooms', code, 'dashboards', userId] as const;

/** 한 사람의 대시보드. 남의 것은 말하는 동안 바뀌므로 계속 다시 읽는다. */
export function useDashboardQuery(code: string, userId: string, isMine: boolean) {
  return useQuery({
    queryKey: dashboardQueryKey(code, userId),
    queryFn: () => getDashboard(createClient(), code, userId),
    refetchInterval: isMine ? false : 2000,
    staleTime: isMine ? undefined : 0,
  });
}
