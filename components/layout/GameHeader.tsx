import { CardLabel } from '@/components/common';
import { NextPhaseButton } from '@/components/layout/NextPhaseButton';
import { PhaseCountdown } from '@/components/layout/PhaseCountdown';
import { cn } from '@/utils/cn';
import { PHASES } from '@/constants';
import { getPhase } from '@/utils/game';
import type { PhaseKey } from '@/types';

export interface GameHeaderProps {
  code: string;
  phase: PhaseKey;
  /** 방장에게만 다음 단계로 넘기는 버튼을 보여준다. */
  isHost?: boolean;
}

/** 게임 화면 상단: 방 코드, 진행 단계, 남은 시간, 방장의 다음 단계 버튼 */
export function GameHeader({ code, phase, isHost = false }: GameHeaderProps) {
  const { phase: current, index, next } = getPhase(phase);

  return (
    <header className="border-b border-line bg-bg">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-6 py-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <CardLabel>
              Room · {code} · {String(index + 1).padStart(2, '0')}/
              {String(PHASES.length).padStart(2, '0')}
            </CardLabel>
            <h1 className="text-heading">{current.label}</h1>
          </div>
          {isHost && next && <NextPhaseButton code={code} phase={phase} />}
        </div>

        <ol className="flex gap-1" aria-label="진행 단계">
          {PHASES.map((p, i) => (
            <li
              key={p.key}
              aria-current={i === index ? 'step' : undefined}
              title={p.label}
              className={cn(
                'h-1 flex-1 rounded-full',
                i < index ? 'bg-ink-muted' : i === index ? 'bg-accent' : 'bg-surface-raised',
              )}
            />
          ))}
        </ol>

        {current.seconds && (
          <PhaseCountdown code={code} label={current.label} total={current.seconds} />
        )}
      </div>
    </header>
  );
}
