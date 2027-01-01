import { useMutation, useQueryClient } from '@tanstack/react-query';
import { notesQueryKey } from '@/hooks/useNotesQuery';

/** 내 수첩을 고치고 다시 읽는다. 예: useNotesMutation(roomId, addNote) */
export function useNotesMutation<Variables>(
  roomId: string,
  action: (variables: Variables) => Promise<void>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: action,
    onSettled: () => queryClient.invalidateQueries({ queryKey: notesQueryKey(roomId) }),
  });
}
