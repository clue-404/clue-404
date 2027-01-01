import { useQuery } from '@tanstack/react-query';
import { getInvestigation } from '@/apis/investigation';
import { createClient } from '@/lib/supabase/client';

export const investigationQueryKey = (code: string) => ['rooms', code, 'investigation'] as const;

/** 나에게 보이는 조사 상태. 첫 데이터는 서버에서 미리 받아 둔다. */
export function useInvestigationQuery(code: string) {
  return useQuery({
    queryKey: investigationQueryKey(code),
    queryFn: () => getInvestigation(createClient(), code),
    // TODO: 방 실시간 채널(#15)이 합쳐지면 investigation_changed 알림을 받을 때만 다시 읽는다.
    refetchInterval: 2000,
  });
}
