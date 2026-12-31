import type { TokenClue } from '@/types';

export interface TokenClueTileProps {
  clue: TokenClue;
  disabled: boolean;
  onDraw: () => void;
}

/** 뒷면만 보이는 토큰 단서. 누르면 토큰을 내고 가져간다. */
export function TokenClueTile({ clue, disabled, onDraw }: TokenClueTileProps) {
  return (
    <button
      type="button"
      disabled={disabled || clue.taken}
      onClick={onDraw}
      className="flex aspect-[3/4] w-28 shrink-0 flex-col items-center justify-between rounded-md bg-card-back p-3 transition-[filter] duration-150 hover:brightness-125 disabled:pointer-events-none disabled:opacity-40"
    >
      <span aria-hidden className="flex flex-1 items-center text-title text-ink-muted">
        {clue.taken ? '' : '?'}
      </span>
      <span className="text-caption text-ink">
        {clue.taken ? '누가 가져감' : `토큰 ${clue.cost}개로 뽑기`}
      </span>
    </button>
  );
}
