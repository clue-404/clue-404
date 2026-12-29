import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types';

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
