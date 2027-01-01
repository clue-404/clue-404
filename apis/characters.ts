import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types';

type Client = SupabaseClient<Database>;

/**
 * 인물 소개서. 제목과 본문으로 된 묶음을 실을 순서대로 준다. 그 인물을 맡은 사람만 읽을 수 있다.
 * 맡지 않은 인물이거나 소개서가 아직 없으면 RLS 때문에 한 줄도 오지 않아 null을 준다.
 */
export async function getCharacterSheet(supabase: Client, scenarioId: string, characterId: string) {
  const { data, error } = await supabase
    .from('character_sheet_sections')
    .select('title, body')
    .eq('scenario_id', scenarioId)
    .eq('character_id', characterId)
    .order('sort_order');
  if (error) throw error;
  return data.length > 0 ? data : null;
}

export type CharacterSheet = NonNullable<Awaited<ReturnType<typeof getCharacterSheet>>>;
