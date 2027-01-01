import { useMutation, useQueryClient } from '@tanstack/react-query';
import { discussionQueryKey } from '@/hooks/useDiscussionQuery';

/** 토론 중 행동 하나를 보내고 토론 상태를 다시 받는다. 예: useDiscussionMutation(endMyTurn) */
export function useDiscussionMutation<Variables extends { code: string }>(
  action: (variables: Variables) => Promise<void>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: action,
    onSettled: (_data, _error, { code }) =>
      queryClient.invalidateQueries({ queryKey: discussionQueryKey(code) }),
  });
}
