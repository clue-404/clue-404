import type { SupabaseClient } from '@supabase/supabase-js';
import { getRoom, getRoomPlayers } from '@/apis/rooms';
import { getScenarioCharacters } from '@/apis/scenarios';
import type { Database, ScenarioCharacter } from '@/types';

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

/** 이 방에서 내가 맡은 인물과 그 소개서. 보여줄 수 없으면 이유를 돌려준다. */
export type MyCharacterSheet =
  | { status: 'ready'; character: ScenarioCharacter; sheet: CharacterSheet }
  | { status: 'not_in_room' | 'no_character' | 'no_sheet' };

export async function getMyCharacterSheet(
  supabase: Client,
  code: string,
): Promise<MyCharacterSheet> {
  const { data: auth } = await supabase.auth.getClaims();
  const myId = auth?.claims.sub;
  // 로그인하지 않았거나 참가하지 않은 방은 RLS 때문에 보이지 않는다.
  const room = myId ? await getRoom(supabase, code) : null;
  if (!room?.scenario) return { status: 'not_in_room' };

  const players = await getRoomPlayers(supabase, room.id);
  const characterId = players.find((p) => p.user_id === myId)?.character_id;
  if (!characterId) return { status: 'no_character' };

  const [characters, sheet] = await Promise.all([
    getScenarioCharacters(supabase, room.scenario.id),
    getCharacterSheet(supabase, room.scenario.id, characterId),
  ]);
  const character = characters.find((c) => c.id === characterId);
  if (!character || !sheet) return { status: 'no_sheet' };
  return { status: 'ready', character, sheet };
}
