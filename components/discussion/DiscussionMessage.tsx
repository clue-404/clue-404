'use client';

import { useDiscussion } from '@/hooks/useDiscussion';

/** 방금 한 행동이 저장되지 않았을 때의 안내 */
export function DiscussionMessage() {
  if (!useDiscussion().failed) return null;
  return (
    <p role="alert" className="text-body-sm text-warning">
      저장하지 못했어요. 잠시 후 다시 시도해요
    </p>
  );
}
