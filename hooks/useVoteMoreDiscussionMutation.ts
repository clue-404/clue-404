import { useMutation, useQueryClient } from '@tanstack/react-query';
import { voteMoreDiscussion } from '@/apis/discussion';
import { discussionQueryKey } from '@/hooks/useDiscussionQuery';

export function useVoteMoreDiscussionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: voteMoreDiscussion,
    onSettled: (_data, _error, { code }) =>
      queryClient.invalidateQueries({ queryKey: discussionQueryKey(code) }),
  });
}
