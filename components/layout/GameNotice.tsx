import { ButtonLink } from '@/components/common';
import { GameHeader } from '@/components/layout/GameHeader';
import type { PhaseKey } from '@/types';

export interface GameNoticeProps {
  code: string;
  phase: PhaseKey;
  message: string;
}

/** 게임 화면을 보여줄 수 없을 때의 안내. 대기실로 돌아가는 길을 준다. */
export function GameNotice({ code, phase, message }: GameNoticeProps) {
  return (
    <div className="flex h-dvh flex-col">
      <GameHeader code={code} phase={phase} />
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-6 text-center">
        <p className="text-body text-ink-muted">{message}</p>
        <ButtonLink href={`/rooms/${code}`}>대기실로 가기</ButtonLink>
      </main>
    </div>
  );
}
