import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getMyCharacterSheet } from '@/apis/characters';
import { getRoom } from '@/apis/rooms';
import { CharacterBook } from '@/components/briefing/CharacterBook';
import { GameHeader } from '@/components/layout/GameHeader';
import { GameNotice } from '@/components/layout/GameNotice';
import { PhaseSync } from '@/components/layout/PhaseSync';
import { SHEET_UNAVAILABLE_MESSAGES } from '@/constants';
import { createClient } from '@/lib/supabase/server';
import type { RoomPhase } from '@/types';
import { sheetToBookBlocks } from '@/utils/book';
import { roomPhaseHref } from '@/utils/game';

export const metadata: Metadata = { title: '개인 단서 확인' };

export default async function BriefingPage({ params }: PageProps<'/rooms/[code]/briefing'>) {
  const code = (await params).code.toUpperCase();
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const myId = auth?.claims.sub;
  const room = myId ? await getRoom(supabase, code) : null;
  // 소개서 확인 단계가 아니면 방이 지금 있는 단계로 보낸다.
  if (room && room.phase !== 'briefing') redirect(roomPhaseHref(code, room.phase as RoomPhase));

  // 소개서는 게임이 시작된 방에서 맡은 사람만 읽을 수 있다. 다른 인물의 것은 RLS 때문에 오지 않는다.
  const mine = await getMyCharacterSheet(supabase, code);
  if (mine.status !== 'ready') {
    return (
      <GameNotice code={code} phase="briefing" message={SHEET_UNAVAILABLE_MESSAGES[mine.status]} />
    );
  }

  return (
    <div className="flex h-dvh flex-col">
      <PhaseSync code={code} phase="briefing" />
      <GameHeader code={code} phase="briefing" isHost={room?.host_id === myId} />
      <main className="flex min-h-0 flex-1 flex-col items-center gap-4 px-6 py-6">
        <CharacterBook
          character={mine.character}
          blocks={sheetToBookBlocks(mine.sheet)}
          className="w-full flex-1"
        />
        <p className="text-caption text-ink-muted">
          이 내용은 나에게만 보여요. 다른 사람에게 그대로 보여주지 마세요.
        </p>
      </main>
    </div>
  );
}
