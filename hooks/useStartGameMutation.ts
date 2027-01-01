import { useMutation, useQueryClient } from '@tanstack/react-query';
import { startGame } from '@/apis/rooms';
import { roomQueryKey } from '@/hooks/useRoomQuery';

export function useStartGameMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: startGame,
    onSuccess: (_data, { code }) => queryClient.invalidateQueries({ queryKey: roomQueryKey(code) }),
  });
}
