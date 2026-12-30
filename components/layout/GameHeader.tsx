import { SheetButton } from '@/components/briefing/SheetButton';
import { ButtonLink, CardLabel, PhaseTimer } from '@/components/common';
import { cn } from '@/utils/cn';
import { PHASES } from '@/constants';
import { getPhase, phaseHref } from '@/utils/game';
import type { PhaseKey } from '@/types';

/** 내 소개서 버튼을 보여주는 단계 */
const SHEET_PHASES: PhaseKey[] = [
  'investigation-1',
  'discussion-1',
  'investigation-2',
  'discussion-2',
];

export interface GameHeaderProps {
  code: string;
  phase: PhaseKey;
}

/** 게임 화면 상단: 방 코드, 진행 단계, 남은 시간, 다음 단계 이동 */
export function GameHeader({ code, phase }: GameHeaderProps) {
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
          <div className="flex items-center gap-2">
            {/* 조사와 토론 중에는 내 소개서를 다시 펼쳐 볼 수 있다. */}
            {SHEET_PHASES.includes(phase) && <SheetButton code={code} />}
            {/* TODO: 서버 연동 후에는 방장이 넘기거나 시간이 끝나면 자동으로 이동한다. */}
            {next && (
              <ButtonLink href={phaseHref(code, next)} size="sm">
                다음: {next.label}
              </ButtonLink>
            )}
          </div>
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
          <PhaseTimer phase="남은 시간" remaining={current.seconds} total={current.seconds} />
        )}
      </div>
    </header>
  );
}
