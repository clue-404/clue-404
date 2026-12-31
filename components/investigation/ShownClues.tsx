'use client';

import { OpenableClue } from '@/components/investigation/OpenableClue';
import { useInvestigation } from '@/hooks/useInvestigation';

/** 이번 조사에서 다른 사람이 나에게 보여준 카드 */
export function ShownClues() {
  const { game, nameOf } = useInvestigation();
  if (game.shownToMe.length === 0) return null;
  return (
    <section className="flex flex-col gap-3 rounded-lg bg-surface p-4">
      <h2 className="text-body font-medium">나에게 보여준 카드</h2>
      <div className="flex flex-wrap gap-2">
        {game.shownToMe.map((clue) => (
          <OpenableClue key={clue.id} clue={clue} note={nameOf(clue.shownBy)} />
        ))}
      </div>
    </section>
  );
}
