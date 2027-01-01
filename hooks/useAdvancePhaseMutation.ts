import { useMutation, useQueryClient } from '@tanstack/react-query';
import { advancePhase } from '@/apis/rooms';
import { roomQueryKey } from '@/hooks/useRoomQuery';

export function useAdvancePhaseMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: advancePhase,
    // 실패해도 다시 받는다. 다른 사람이 먼저 넘겼을 수 있다.
    onSettled: (_data, _error, { code }) =>
      queryClient.invalidateQueries({ queryKey: roomQueryKey(code) }),
  });
}
