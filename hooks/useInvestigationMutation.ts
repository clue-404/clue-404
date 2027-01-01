import { useMutation, useQueryClient } from '@tanstack/react-query';
import { investigationQueryKey } from '@/hooks/useInvestigationQuery';

/**
 * 조사 중 행동 하나를 보낸다. 예: useInvestigationMutation(drawClue)
 * 성공해도 실패해도 상태를 다시 받는다. 다른 사람이 먼저 가져갔으면 그 결과가 보여야 한다.
 */
export function useInvestigationMutation<Variables extends { code: string }, Result>(
  action: (variables: Variables) => Promise<Result>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: action,
    onSettled: (_data, _error, { code }) =>
      queryClient.invalidateQueries({ queryKey: investigationQueryKey(code) }),
  });
}
