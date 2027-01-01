import { addNote, removeNote, updateNote } from '@/apis/notes';
import { useNotesMutation } from '@/hooks/useNotesMutation';
import { useNotesQuery } from '@/hooks/useNotesQuery';
import type { NotePhase, PlayerNote } from '@/types';

/** 내 수첩을 읽고 고치는 것. 수첩과 사진첩이 같이 쓴다. */
export function useNotebook(roomId: string, phase: NotePhase) {
  const { data: notes = [], isError } = useNotesQuery(roomId);
  const add = useNotesMutation(roomId, addNote);
  const update = useNotesMutation(roomId, updateNote);
  const remove = useNotesMutation(roomId, removeNote);
  return {
    failed: isError || add.isError || update.isError || remove.isError,
    /** 한 사람의 칸(NotebookSection)에 넘길 것. null이면 사건 메모 */
    sectionOf: (aboutUserId: string | null) => ({
      notes: notes.filter((n) => n.aboutUserId === aboutUserId),
      onAdd: (body: string) => add.mutateAsync({ roomId, aboutUserId, phase, body }),
      onUpdate: (id: string, changes: Partial<Pick<PlayerNote, 'body' | 'isSuspicious'>>) =>
        update.mutate({ id, changes }),
      onRemove: (id: string) => remove.mutate({ id }),
    }),
  };
}
