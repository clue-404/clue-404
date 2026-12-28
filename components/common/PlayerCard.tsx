import { cn } from '@/utils/cn';
import { Badge } from './Badge';

export type PlayerStatus = 'alive' | 'dead' | 'accused';

export interface PlayerCardProps {
  /** 캐릭터 이름 */
  name: string;
  /** 캐릭터 직업이나 관계 */
  role: string;
  /** 플레이어 닉네임 */
  player?: string;
  status?: PlayerStatus;
  /** 내 캐릭터 */
  isMe?: boolean;
  selected?: boolean;
  onSelect?: () => void;
  className?: string;
}

const statusBadge: Record<PlayerStatus, { label: string; tone: 'neutral' | 'accent' | 'warning' }> =
  {
    alive: { label: '생존', tone: 'neutral' },
    dead: { label: '사망', tone: 'accent' },
    accused: { label: '지목됨', tone: 'warning' },
  };

export function PlayerCard({
  name,
  role,
  player,
  status = 'alive',
  isMe = false,
  selected = false,
  onSelect,
  className,
}: PlayerCardProps) {
  const badge = statusBadge[status];
  const Tag = onSelect ? 'button' : 'div';
  return (
    <Tag
      onClick={onSelect}
      aria-pressed={onSelect ? selected : undefined}
      className={cn(
        'flex w-full items-center gap-4 rounded-lg border bg-surface p-4 text-left',
        selected ? 'border-accent' : 'border-line',
        onSelect && !selected && 'transition-colors duration-150 hover:border-line-strong',
        className,
      )}
    >
      <span
        aria-hidden
        className="flex size-11 shrink-0 items-center justify-center rounded-md bg-surface-raised text-heading text-ink"
      >
        {name.slice(0, 1)}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex items-center gap-2 text-body-sm font-medium text-ink">
          <span className={cn('truncate', status === 'dead' && 'text-ink-muted line-through')}>
            {name}
          </span>
          {isMe && <span className="text-caption text-ink-muted">나</span>}
        </span>
        <span className="truncate text-caption text-ink-muted">
          {role}
          {player && ` · ${player}`}
        </span>
      </span>
      <Badge tone={badge.tone} dot={status !== 'alive'}>
        {badge.label}
      </Badge>
    </Tag>
  );
}
