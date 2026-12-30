import type { Metadata } from 'next';
import { getCharacterSheet } from '@/apis/characters';
import { getRoom, getRoomPlayers } from '@/apis/rooms';
import { getScenarioCharacters } from '@/apis/scenarios';
import { CharacterBook } from '@/components/briefing/CharacterBook';
import { ButtonLink } from '@/components/common';
import { GameHeader } from '@/components/layout/GameHeader';
import { createClient } from '@/lib/supabase/server';
import { sheetToBookBlocks } from '@/utils/book';

export const metadata: Metadata = { title: '개인 단서 확인' };

export default async function BriefingPage({ params }: PageProps<'/rooms/[code]/briefing'>) {
  const code = (await params).code.toUpperCase();
  const supabase = await createClient();

  const { data: auth } = await supabase.auth.getClaims();
  const myId = auth?.claims.sub;
  // 로그인하지 않았거나 참가하지 않은 방은 RLS 때문에 보이지 않는다.
  const room = myId ? await getRoom(supabase, code) : null;
  if (!room?.scenario) {
    return <Notice code={code} message="참가한 방에서만 인물 소개서를 볼 수 있어요." />;
  }

  const players = await getRoomPlayers(supabase, room.id);
  const characterId = players.find((p) => p.user_id === myId)?.character_id;
  if (!characterId) {
    return <Notice code={code} message="아직 인물을 고르지 않았어요. 대기실에서 인물을 골라요." />;
  }

  // 소개서는 맡은 사람만 읽을 수 있다. 다른 인물의 것은 RLS 때문에 오지 않는다.
  const [characters, sheet] = await Promise.all([
    getScenarioCharacters(supabase, room.scenario.id),
    getCharacterSheet(supabase, room.scenario.id, characterId),
  ]);
  const character = characters.find((c) => c.id === characterId);
  if (!character || !sheet) {
    return <Notice code={code} message="이 인물의 소개서가 아직 준비되지 않았어요." />;
  }

  return (
    <div className="flex h-dvh flex-col">
      <GameHeader code={code} phase="briefing" />
      <main className="flex min-h-0 flex-1 flex-col items-center gap-4 px-6 py-6">
        <CharacterBook
          character={character}
          blocks={sheetToBookBlocks(sheet)}
          className="w-full flex-1"
        />
        <p className="text-caption text-ink-muted">
          이 내용은 나에게만 보여요. 다른 사람에게 그대로 보여주지 마세요.
        </p>
      </main>
    </div>
  );
}

/** 소개서를 보여줄 수 없을 때의 안내 */
function Notice({ code, message }: { code: string; message: string }) {
  return (
    <div className="flex h-dvh flex-col">
      <GameHeader code={code} phase="briefing" />
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-6 text-center">
        <p className="text-body text-ink-muted">{message}</p>
        <ButtonLink href={`/rooms/${code}`}>대기실로 가기</ButtonLink>
      </main>
    </div>
  );
}
