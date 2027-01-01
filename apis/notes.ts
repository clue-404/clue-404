import { createClient } from '@/lib/supabase/client';
import type { NotePhase, PlayerNote } from '@/types';

/** 이 방에서 내가 수첩에 적은 것 전부. 적은 순서대로 온다. */
export async function getNotes(roomId: string): Promise<PlayerNote[]> {
  const { data, error } = await createClient()
    .from('player_notes')
    .select('id, about_user_id, phase, body, is_suspicious')
    .eq('room_id', roomId)
    .order('created_at');
  if (error) throw error;
  return data.map((n) => ({
    id: n.id,
    aboutUserId: n.about_user_id,
    phase: n.phase as NotePhase,
    body: n.body,
    isSuspicious: n.is_suspicious,
  }));
}

export async function addNote({
  roomId,
  aboutUserId,
  phase,
  body,
}: { roomId: string } & Pick<PlayerNote, 'aboutUserId' | 'phase' | 'body'>) {
  const { error } = await createClient()
    .from('player_notes')
    .insert({ room_id: roomId, about_user_id: aboutUserId, phase, body });
  if (error) throw error;
}

export async function updateNote({
  id,
  changes: { body, isSuspicious },
}: {
  id: string;
  changes: Partial<Pick<PlayerNote, 'body' | 'isSuspicious'>>;
}) {
  const { error } = await createClient()
    .from('player_notes')
    .update({ body, is_suspicious: isSuspicious })
    .eq('id', id);
  if (error) throw error;
}

export async function removeNote({ id }: { id: string }) {
  const { error } = await createClient().from('player_notes').delete().eq('id', id);
  if (error) throw error;
}
