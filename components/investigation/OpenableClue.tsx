'use client';

import Image from 'next/image';
import { useState } from 'react';
import { Button, Modal } from '@/components/common';
import { ClueTile, type ClueTileProps } from '@/components/investigation/ClueTile';
import type { Clue } from '@/types';

export interface OpenableClueProps extends Pick<ClueTileProps, 'note' | 'className'> {
  clue: Clue;
}

/** 누르면 내용을 크게 볼 수 있는 단서 카드 */
export function OpenableClue({ clue, ...tile }: OpenableClueProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <ClueTile clue={clue} onClick={() => setOpen(true)} {...tile} />
      {open && (
        <Modal title={clue.title} onClose={() => setOpen(false)}>
          {clue.imagePath && (
            <div className="relative h-56 w-full shrink-0">
              <Image src={clue.imagePath} alt="" fill unoptimized className="object-contain" />
            </div>
          )}
          <p className="text-body whitespace-pre-line text-ink">{clue.body}</p>
          <Button variant="soft" onClick={() => setOpen(false)}>
            닫기
          </Button>
        </Modal>
      )}
    </>
  );
}
