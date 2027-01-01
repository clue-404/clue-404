import { useMutation, useQueryClient } from '@tanstack/react-query';
import { dashboardQueryKey } from '@/hooks/useDashboardQuery';
import type { Dashboard } from '@/types';

/**
 * 내 대시보드를 고친다. 예: useDashboardMutation(code, myId, removeDashboardItem)
 * preview를 주면 저장이 끝나기 전에 화면부터 바꾼다.
 */
export function useDashboardMutation<Variables>(
  code: string,
  myId: string,
  action: (variables: Variables) => Promise<void>,
  preview?: (dashboard: Dashboard, variables: Variables) => Dashboard,
) {
  const queryClient = useQueryClient();
  const queryKey = dashboardQueryKey(code, myId);
  return useMutation({
    mutationFn: action,
    onMutate: async (variables) => {
      if (!preview) return;
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData<Dashboard>(queryKey, (d) => d && preview(d, variables));
    },
    // 실패했을 때도 다시 받아서 저장된 모습으로 되돌린다.
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });
}
