import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types';

type Client = SupabaseClient<Database>;

/**
 * 인물 소개서와 목표, 개인 단서. 그 인물을 맡은 사람만 읽을 수 있다.
 * 맡지 않은 인물이거나 소개서가 아직 없으면 RLS 때문에 null이 온다.
 */
export async function getCharacterSheet(supabase: Client, scenarioId: string, characterId: string) {
  const [sheet, clues] = await Promise.all([
    supabase
      .from('character_sheets')
      .select('sheet, goals')
      .eq('scenario_id', scenarioId)
      .eq('character_id', characterId)
      .maybeSingle(),
    supabase
      .from('character_private_clues')
      .select('title, body, image_path')
      .eq('scenario_id', scenarioId)
      .eq('character_id', characterId)
      .order('sort_order'),
  ]);
  if (sheet.error) throw sheet.error;
  if (clues.error) throw clues.error;
  if (!sheet.data) return null;
  return { ...sheet.data, clues: clues.data };
}

export type CharacterSheet = NonNullable<Awaited<ReturnType<typeof getCharacterSheet>>>;
