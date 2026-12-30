import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database, ScenarioCharacter } from '@/types';

type Client = SupabaseClient<Database>;

/** 시나리오 목록. 누구나 읽을 수 있다. */
export async function getScenarios(supabase: Client) {
  const { data, error } = await supabase
    .from('scenarios')
    .select('id, title, max_players')
    .order('id');
  if (error) throw error;
  return data;
}

/** 시나리오 하나. 없으면 null. */
export async function getScenario(supabase: Client, id: string) {
  const { data, error } = await supabase
    .from('scenarios')
    .select('id, title, max_players')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

/**
 * 시나리오의 인물 공개 정보. 보여줄 순서대로. 누구나 읽을 수 있다.
 * playableOnly를 켜면 플레이어가 맡을 수 있는 인물만 돌려준다.
 */
export async function getScenarioCharacters(
  supabase: Client,
  scenarioId: string,
  { playableOnly = false }: { playableOnly?: boolean } = {},
): Promise<ScenarioCharacter[]> {
  let query = supabase
    .from('scenario_characters')
    .select('id, name, role, intro, portrait_path')
    .eq('scenario_id', scenarioId)
    .order('sort_order');
  if (playableOnly) query = query.eq('is_playable', true);

  const { data, error } = await query;
  if (error) throw error;
  return data.map(({ portrait_path, ...character }) => ({
    ...character,
    portrait: portrait_path ?? undefined,
  }));
}
