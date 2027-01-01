'use client';

import { Button, Modal } from '@/components/common';
import { useInvestigation } from '@/hooks/useInvestigation';

/** 문이 잠긴 방에서 나가기 전에 무엇이 풀리고 취소되는지 알리고 확인받는 창 */
export function LeavePlaceModal({ onClose }: { onClose: () => void }) {
  const { code, game, here, disabled, move } = useInvestigation();
  const hall = game.places.find((p) => p.isHall);
  if (!hall) return null;

  return (
    <Modal title="문을 열고 나가시겠습니까?" onClose={onClose}>
      {(here.lockedUntil !== null || game.trade) && (
        <div className="flex flex-col gap-1 text-body-sm text-ink-muted">
          {here.lockedUntil !== null && <p>문이 현재 잠겨 있습니다. 나가면 잠금이 풀립니다.</p>}
          {game.trade && <p>답을 기다리는 거래는 취소됩니다.</p>}
        </div>
      )}
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={onClose}>
          취소
        </Button>
        <Button
          variant="primary"
          disabled={disabled}
          onClick={() => {
            move.mutate({ code, placeId: hall.id });
            onClose();
          }}
        >
          나가기
        </Button>
      </div>
    </Modal>
  );
}
