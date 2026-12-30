import type { Metadata } from 'next';
import { CharacterBook } from '@/components/briefing/CharacterBook';
import { GameHeader } from '@/components/layout/GameHeader';
import { myCharacter, privateClues } from '@/mocks/game';
import { mockScenario } from '@/mocks/lobby';
import type { BookBlock } from '@/types';

export const metadata: Metadata = { title: '개인 단서 확인' };

export default async function BriefingPage({ params }: PageProps<'/rooms/[code]/briefing'>) {
  const code = (await params).code.toUpperCase();

  // TODO: 내 인물과 소개서 글은 아직 목업이다. 서버에서 불러오게 되면 바꾼다.
  const character = {
    id: 'butler',
    name: myCharacter.name,
    role: myCharacter.role,
    intro: mockScenario.characters.find((c) => c.name === myCharacter.name)?.intro ?? '',
  };
  const blocks: BookBlock[] = [
    { kind: 'heading', text: '당신은 누구인가' },
    ...myCharacter.sheet.map((text) => ({ kind: 'paragraph' as const, text })),
    { kind: 'heading', text: '목표' },
    ...myCharacter.goals.map((text) => ({ kind: 'paragraph' as const, text })),
    { kind: 'heading', text: '개인 단서' },
    ...privateClues.flatMap((clue) => [
      { kind: 'subheading' as const, text: clue.title },
      { kind: 'paragraph' as const, text: clue.body },
    ]),
  ];

  return (
    <div className="flex h-dvh flex-col">
      <GameHeader code={code} phase="briefing" />
      <main className="flex min-h-0 flex-1 flex-col items-center gap-4 px-6 py-6">
        <CharacterBook character={character} blocks={blocks} className="w-full flex-1" />
        <p className="text-caption text-ink-muted">
          이 내용은 나에게만 보여요. 다른 사람에게 그대로 보여주지 마세요.
        </p>
      </main>
    </div>
  );
}
