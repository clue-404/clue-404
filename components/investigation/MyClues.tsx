'use client';

import { OpenableClue } from '@/components/investigation/OpenableClue';
import { useInvestigation } from '@/hooks/useInvestigation';

/** 카드가 적어도 이만큼의 자리는 보여준다 */
const HAND_SLOTS = 6;

/** 내가 가진 카드 */
export function MyClues() {
  const { myClues } = useInvestigation().game;
  return (
    <section className="flex flex-col gap-3 rounded-lg bg-surface p-4">
      <h2 className="text-body font-medium">내 카드 {myClues.length}장</h2>
      <div className="grid grid-cols-3 gap-2">
        {myClues.map((clue) => (
          <OpenableClue key={clue.id} clue={clue} className="w-full!" />
        ))}
        {Array.from({ length: Math.max(0, HAND_SLOTS - myClues.length) }, (_, i) => (
          <span key={i} aria-hidden className="aspect-[3/4] rounded-md bg-surface-raised" />
        ))}
      </div>
    </section>
  );
}
