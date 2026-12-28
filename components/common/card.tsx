import type { HTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** raised: 카드 안의 카드, 선택된 항목처럼 한 단계 위에 놓일 때 */
  raised?: boolean;
}

/** 그림자 대신 1px 선으로 구분하는 기본 면. */
export function Card({ raised = false, className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-lg border border-line p-6',
        raised ? 'bg-surface-raised' : 'bg-surface',
        className,
      )}
      {...props}
    />
  );
}

export function CardLabel({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn('font-mono text-label text-ink-muted uppercase', className)} {...props} />
  );
}
