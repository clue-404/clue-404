'use client';

import { useState } from 'react';
import { Button, Modal } from '@/components/common';
import { useDiscussion } from '@/hooks/useDiscussion';

/** 내 차례일 때만 보이는 발언 끝내기 버튼과 확인 창 */
export function EndTurnButton() {
  const { code, myId, discussion, turnKey, nameOf, endTurn } = useDiscussion();
  // 확인 창을 띄운 차례. 그 사이에 시간이 다 되면 창도 닫힌다.
  const [confirmingTurnKey, setConfirmingTurnKey] = useState<string | null>(null);
  const { speakerId, nextSpeakerId } = discussion;
  if (speakerId !== myId) return null;

  const close = () => setConfirmingTurnKey(null);
  return (
    <>
      <Button
        size="sm"
        variant="primary"
        disabled={endTurn.isPending}
        onClick={() => setConfirmingTurnKey(turnKey)}
      >
        발언 끝내기
      </Button>
      {confirmingTurnKey === turnKey && (
        <Modal title="발언을 끝낼까요?" onClose={close}>
          <p className="text-body-sm text-ink-muted">
            {nextSpeakerId
              ? `바로 ${nameOf(nextSpeakerId)}의 차례가 돼요. 남은 시간은 돌려받을 수 없어요.`
              : '바로 추가 토론 투표로 넘어가요. 남은 시간은 돌려받을 수 없어요.'}
          </p>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={close}>
              계속 말하기
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                close();
                endTurn.mutate({ code });
              }}
            >
              발언 끝내기
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
