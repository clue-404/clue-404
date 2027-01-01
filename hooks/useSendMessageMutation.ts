import { useMutation, useQueryClient } from '@tanstack/react-query';
import { sendMessage } from '@/apis/messages';
import { addRoomMessage } from '@/hooks/useRoomMessagesQuery';

export function useSendMessageMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: sendMessage,
    // 실시간 연결이 끊겨 있어도 내가 보낸 메시지는 바로 보인다.
    onSuccess: (message, { code }) => addRoomMessage(queryClient, code, message),
  });
}
