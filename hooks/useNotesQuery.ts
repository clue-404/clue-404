import { useQuery } from '@tanstack/react-query';
import { getNotes } from '@/apis/notes';

export const notesQueryKey = (roomId: string) => ['notes', roomId] as const;

/** 내 수첩. 나만 고치므로 고칠 때만 다시 읽는다. */
export function useNotesQuery(roomId: string) {
  return useQuery({ queryKey: notesQueryKey(roomId), queryFn: () => getNotes(roomId) });
}
