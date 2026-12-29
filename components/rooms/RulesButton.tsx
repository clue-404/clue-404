'use client';

import { useState, type ReactNode } from 'react';
import { Button, Modal } from '@/components/common';

/** 진행 방식을 모달로 보여준다. */
export function RulesButton({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)} aria-label="진행 방식">
        ?
      </Button>
      {open && (
        <Modal title="진행 방식" onClose={() => setOpen(false)}>
          {children}
          <Button onClick={() => setOpen(false)}>닫기</Button>
        </Modal>
      )}
    </>
  );
}
