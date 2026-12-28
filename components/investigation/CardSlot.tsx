import { Badge, Button } from '@/components/common';

export interface CardSlotProps {
  cost: number;
  important: boolean;
  /** 가진 토큰이 모자라면 가져갈 수 없다 */
  affordable: boolean;
  onTake: () => void;
}

/** 방에 놓인 카드의 뒷면. 가져가기 전에는 중요도와 비용만 보인다. */
export function CardSlot({ cost, important, affordable, onTake }: CardSlotProps) {
  return (
    <div className="flex aspect-[3/4] flex-col justify-between rounded-lg border border-line bg-surface-raised p-4">
      <div className="flex items-center justify-between">
        <span className="font-mono text-label text-ink-muted uppercase">Card</span>
        {important ? <Badge tone="accent">중요</Badge> : <Badge>일반</Badge>}
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-caption text-ink-muted">토큰 {cost}개</span>
        <Button size="sm" onClick={onTake} disabled={!affordable}>
          가져가기
        </Button>
      </div>
    </div>
  );
}
