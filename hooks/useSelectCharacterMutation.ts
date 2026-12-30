import { useMutation, useQueryClient } from '@tanstack/react-query';
import { selectCharacter } from '@/apis/rooms';
import { roomPlayersQueryKey } from '@/hooks/useRoomPlayersQuery';

export function useSelectCharacterMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: selectCharacter,
    // 실패했을 때도 다시 받는다. 다른 참가자가 먼저 골랐으면 그 결과가 화면에 보여야 한다.
    onSettled: (_data, _error, { code }) =>
      queryClient.invalidateQueries({ queryKey: roomPlayersQueryKey(code) }),
  });
}
