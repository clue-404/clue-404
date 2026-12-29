import { useMutation } from '@tanstack/react-query';
import { createRoom } from '@/apis/rooms';

export function useCreateRoomMutation() {
  return useMutation({ mutationFn: createRoom });
}
