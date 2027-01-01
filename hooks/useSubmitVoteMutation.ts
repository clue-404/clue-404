import { useMutation, useQueryClient } from '@tanstack/react-query';
import { submitVote } from '@/apis/votes';
import { myVoteQueryKey } from '@/hooks/useMyVoteQuery';
import { roomPlayersQueryKey } from '@/hooks/useRoomPlayersQuery';

export function useSubmitVoteMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: submitVote,
    // 실패했을 때도 다시 받는다. 이미 낸 표가 있으면 그 표가 화면에 보여야 한다.
    // 제출 현황도 바로 다시 받는다.
    onSettled: (_data, _error, { code }) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: myVoteQueryKey(code) }),
        queryClient.invalidateQueries({ queryKey: roomPlayersQueryKey(code) }),
      ]),
  });
}
