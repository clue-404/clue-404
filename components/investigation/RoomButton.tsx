import { Badge } from '@/components/common';
import { cn } from '@/utils/cn';

export interface RoomButtonProps {
  name: string;
  kind: 'private' | 'shared';
  /** 이번 턴에 열려 있는지 */
  open: boolean;
  /** 문을 잠갔는지 (개인방만) */
  locked: boolean;
  cardCount: number;
  selected: boolean;
  onSelect: () => void;
}

export function RoomButton({
  name,
  kind,
  open,
  locked,
  cardCount,
  selected,
  onSelect,
}: RoomButtonProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={!open}
      aria-pressed={selected}
      className={cn(
        'flex w-full items-center justify-between gap-3 rounded-lg border bg-surface px-4 py-3 text-left transition-colors duration-150',
        selected ? 'border-accent' : 'border-line hover:border-line-strong',
        !open && 'cursor-not-allowed',
      )}
    >
      <span className="flex flex-col">
        <span className={cn('text-body-sm font-medium', open ? 'text-ink' : 'text-ink-muted')}>
          {name}
        </span>
        <span className="text-caption text-ink-muted">
          {kind === 'shared'
            ? '모두가 함께 있는 방'
            : open
              ? `카드 ${cardCount}장`
              : '이번 턴에 닫힘'}
        </span>
      </span>
      {locked && <Badge tone="warning">잠김</Badge>}
    </button>
  );
}
