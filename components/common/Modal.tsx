'use client';

import { useEffect, useId, type ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface ModalProps {
  title: ReactNode;
  /** 제목 위의 작은 라벨 */
  label?: ReactNode;
  children: ReactNode;
  /** 없으면 바깥을 누르거나 Esc를 눌러도 닫히지 않는다. */
  onClose?: () => void;
  className?: string;
}

/** 화면 가운데 뜨는 창. 뒤는 어둡게 덮는다. */
export function Modal({ title, label, children, onClose, className }: ModalProps) {
  const titleId = useId();

  useEffect(() => {
    if (!onClose) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-20 flex items-center justify-center bg-overlay px-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          'flex max-h-[calc(100dvh-48px)] w-full max-w-sm flex-col gap-6 overflow-y-auto rounded-lg border border-line bg-surface p-6 shadow-overlay',
          className,
        )}
      >
        <div className="flex flex-col gap-2">
          {label && <p className="font-mono text-label tracking-widest text-ink-muted">{label}</p>}
          <h2 id={titleId} className="text-heading">
            {title}
          </h2>
        </div>
        {children}
      </div>
    </div>
  );
}
