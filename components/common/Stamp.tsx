import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface StampProps {
  children: ReactNode;
  tone?: 'accent' | 'success' | 'neutral';
  className?: string;
}

const tones = {
  accent: 'border-accent text-accent-text',
  success: 'border-success text-success',
  neutral: 'border-line-strong text-ink-muted',
};

/** 서류에 찍힌 도장처럼 비스듬히 기운 표시 */
export function Stamp({ children, tone = 'accent', className }: StampProps) {
  return (
    <span
      className={cn(
        'inline-flex -rotate-6 items-center rounded-sm border-2 px-2 py-0.5 text-caption font-semibold tracking-wider uppercase',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
