'use client';

import { Button } from '@/components/common';
import { useOpenAlbum } from '@/hooks/useAlbum';
import { useDiscussion } from '@/hooks/useDiscussion';

/** 누구의 대시보드를 보고 있는지 */
export function DashboardTitle() {
  const { discussion, myId, isMine, viewedId, nameOf } = useDiscussion();
  const openAlbum = useOpenAlbum();
  return (
    <>
      <h2 className="text-heading">{isMine ? '내 대시보드' : `${nameOf(viewedId)}의 대시보드`}</h2>
      {!isMine && (
        <Button
          size="sm"
          variant="soft"
          aria-label={`${nameOf(viewedId)} 사진첩`}
          onClick={() => openAlbum(viewedId)}
        >
          사진첩
        </Button>
      )}
      {isMine && discussion.speakerId === myId && (
        <p className="text-body-sm text-accent-text">
          모두의 화면에 내 대시보드가 먼저 열려요. &lsquo;모두에게 보이기&rsquo;를 누른 것만 남에게
          보여요.
        </p>
      )}
    </>
  );
}
