import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';
import { Badge } from './Badge';

export interface ClueCardProps {
  /** 단서 번호. 'E-07'처럼 표시된다. */
  code: string;
  title: string;
  /** 발견 장소 */
  location?: string;
  /** 아직 열어보지 않은 새 단서 */
  isNew?: boolean;
  /** 모두에게 공개된 단서인지, 나만 가진 단서인지 */
  visibility?: 'private' | 'public';
  children?: ReactNode;
  onClick?: () => void;
  className?: string;
}

export function ClueCard({
  code,
  title,
  location,
  isNew = false,
  visibility = 'private',
  children,
  onClick,
  className,
}: ClueCardProps) {
  const Tag = onClick ? 'button' : 'article';
  return (
    <Tag
      onClick={onClick}
      className={cn(
        'flex w-full flex-col gap-3 rounded-lg border border-line bg-surface p-5 text-left',
        onClick && 'transition-colors duration-150 hover:border-line-strong',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-label text-ink-muted uppercase">{code}</span>
        <div className="flex gap-1.5">
          {isNew && (
            <Badge tone="accent" dot>
              새 단서
            </Badge>
          )}
          <Badge>{visibility === 'public' ? '공개' : '비공개'}</Badge>
        </div>
      </div>
      <h3 className="text-heading text-ink">{title}</h3>
      {location && <p className="text-caption text-ink-muted">발견 장소 · {location}</p>}
      {children && <div className="text-body-sm text-ink-muted">{children}</div>}
    </Tag>
  );
}
