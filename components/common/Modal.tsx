'use client';

import {
  useEffect,
  useId,
  useRef,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react';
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
  const dialogRef = useRef<HTMLDivElement>(null);

  // 열리면 창으로, 닫히면 원래 있던 곳으로 포커스를 옮긴다.
  useEffect(() => {
    const previous = document.activeElement;
    dialogRef.current?.focus();
    return () => {
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, []);

  // Tab을 눌러도 창 밖으로 나가지 않게 한다.
  const keepFocusInside = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab') return;
    const targets = e.currentTarget.querySelectorAll<HTMLElement>(
      'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled)',
    );
    const [first, last] = [targets[0], targets[targets.length - 1]];
    const active = document.activeElement;
    if (!first || !last) {
      e.preventDefault();
    } else if (e.shiftKey && (active === first || active === e.currentTarget)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  };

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
        ref={dialogRef}
        role="dialog"
        tabIndex={-1}
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={keepFocusInside}
        className={cn(
          'flex max-h-[calc(100dvh-48px)] w-full max-w-sm flex-col gap-6 overflow-y-auto rounded-lg border border-line bg-surface p-6 shadow-overlay outline-none',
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
