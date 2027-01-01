import type { Metadata } from 'next';
import { getMyCharacterSheet } from '@/apis/characters';
import { CharacterBook } from '@/components/briefing/CharacterBook';
import { GameHeader } from '@/components/layout/GameHeader';
import { GameNotice } from '@/components/layout/GameNotice';
import { SHEET_UNAVAILABLE_MESSAGES } from '@/constants';
import { createClient } from '@/lib/supabase/server';
import { sheetToBookBlocks } from '@/utils/book';

export const metadata: Metadata = { title: '개인 단서 확인' };

export default async function BriefingPage({ params }: PageProps<'/rooms/[code]/briefing'>) {
  const code = (await params).code.toUpperCase();
  // 소개서는 맡은 사람만 읽을 수 있다. 다른 인물의 것은 RLS 때문에 오지 않는다.
  const mine = await getMyCharacterSheet(await createClient(), code);
  if (mine.status !== 'ready') {
    return (
      <GameNotice code={code} phase="briefing" message={SHEET_UNAVAILABLE_MESSAGES[mine.status]} />
    );
  }

  return (
    <div className="flex h-dvh flex-col">
      <GameHeader code={code} phase="briefing" />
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
