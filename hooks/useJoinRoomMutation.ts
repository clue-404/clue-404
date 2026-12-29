import { useMutation } from '@tanstack/react-query';
import { joinRoom } from '@/apis/rooms';

export function useJoinRoomMutation() {
  return useMutation({ mutationFn: joinRoom });
}
