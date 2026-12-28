'use client';

import { Button, Modal, Portrait } from '@/components/common';
import type { ScenarioCharacter } from '@/types';

export interface CharacterDetailModalProps {
  character: ScenarioCharacter;
  selected: boolean;
  /** 준비 완료 상태면 인물을 바꿀 수 없다. */
  locked: boolean;
  /** 이 인물을 고른 다른 참가자의 닉네임 */
  takenBy?: string;
  onToggle: () => void;
  onClose: () => void;
}

/** 인물 공개 소개와 선택 버튼 */
export function CharacterDetailModal({
  character,
  selected,
  locked,
  takenBy,
  onToggle,
  onClose,
}: CharacterDetailModalProps) {
  const disabledReason = takenBy
    ? `${takenBy}님이 고른 인물이에요`
    : locked
      ? '준비를 취소하면 다시 고를 수 있어요'
      : undefined;

  return (
    <Modal title={character.name} onClose={onClose} className="max-w-md">
      <p className="-mt-4 text-caption text-ink-muted">{character.role}</p>
      <Portrait name={character.name} src={character.portrait} className="mx-auto max-w-60" />
      <p className="text-body text-ink-muted">{character.intro}</p>
      <div className="flex flex-col gap-2">
        <Button
          variant={selected ? 'secondary' : 'primary'}
          disabled={Boolean(disabledReason)}
          onClick={() => {
            onToggle();
            onClose();
          }}
        >
          {selected ? '선택 해제' : '이 인물로 하기'}
        </Button>
        {disabledReason && (
          <p className="text-center text-caption text-ink-muted">{disabledReason}</p>
        )}
      </div>
    </Modal>
  );
}
