'use client';

import { use, useState } from 'react';
import { Button, PlayerCard } from '@/components/common';
import { GameHeader } from '@/components/layout/game-header';
import { MY_ID, mockParticipants, mockScenario } from '@/lib/mock/lobby';

export default function VotePage({ params }: PageProps<'/rooms/[code]/vote'>) {
  const code = use(params).code.toUpperCase();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const myCharacterId = mockParticipants.find((p) => p.id === MY_ID)?.characterId ?? 'butler';
  const selected = mockScenario.characters.find((c) => c.id === selectedId);

  return (
    <>
      <GameHeader code={code} phase="vote" />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 py-12">
        <section className="flex flex-col gap-2">
          <h2 className="text-title">범인이라고 생각하는 사람을 골라요</h2>
          <p className="text-body-sm text-ink-muted">
            한 번 제출하면 바꿀 수 없어요. 모두 제출하면 진상이 공개돼요.
          </p>
        </section>

        <div className="grid gap-3 sm:grid-cols-2">
          {mockScenario.characters.map((c) => (
            <PlayerCard
              key={c.id}
              name={c.name}
              role={c.role}
              player={mockParticipants.find((p) => p.characterId === c.id)?.nickname}
              isMe={c.id === myCharacterId}
              selected={c.id === selectedId}
              onSelect={submitted ? undefined : () => setSelectedId(c.id)}
            />
          ))}
        </div>

        {/* TODO: 서버 연동 후 투표를 저장하고, 모두 제출하면 결과 화면으로 이동한다. */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button
            variant="primary"
            disabled={!selected || submitted}
            onClick={() => setSubmitted(true)}
          >
            {selected ? `${selected.name}을(를) 범인으로 지목하기` : '범인 지목하기'}
          </Button>
          {submitted && (
            <p className="text-body-sm text-ink-muted" aria-live="polite">
              제출했어요. 다른 사람들을 기다리는 중이에요.
            </p>
          )}
        </div>
      </main>
    </>
  );
}
