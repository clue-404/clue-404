'use client';

import { Button } from '@/components/common';
import { useDiscussion } from '@/hooks/useDiscussion';

/** 남의 대시보드를 보다가 내 것으로 돌아가는 버튼 */
export function MyDashboardButton() {
  const { myId, isMine, view } = useDiscussion();
  if (isMine) return null;
  return (
    <Button size="sm" variant="soft" onClick={() => view(myId)}>
      내 대시보드로
    </Button>
  );
}
