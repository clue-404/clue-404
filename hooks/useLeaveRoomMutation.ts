import { useMutation } from '@tanstack/react-query';
import { leaveRoom } from '@/apis/rooms';

export function useLeaveRoomMutation() {
  return useMutation({ mutationFn: leaveRoom });
}
