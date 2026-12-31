'use client';

import { Button } from '@/components/common';
import { useDiscussion } from '@/hooks/useDiscussion';

/** 모두 발언한 뒤 한 바퀴 더 할지 정하는 투표 */
export function MoreDiscussionVote() {
  const { code, discussion, vote } = useDiscussion();
  if (discussion.stage !== 'voting') return null;

  const disabled = vote.isPending;
  const onVote = (agree: boolean) => vote.mutate({ code, agree });
  const { agreeCount, disagreeCount, neededCount, myVote } = discussion;
  return (
    <section className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-lg bg-accent-soft px-5 py-4">
      <div className="mr-auto flex flex-col">
        <h2 className="text-heading">한 바퀴 더 이야기할까요?</h2>
        <p aria-live="polite" className="text-body-sm text-accent-text">
          {neededCount}명이 찬성하면 이어서 해요. 지금 찬성 {agreeCount}명, 반대 {disagreeCount}명
        </p>
      </div>
      <Button disabled={disabled} aria-pressed={myVote === false} onClick={() => onVote(false)}>
        {myVote === false ? '반대했어요' : '그만하기'}
      </Button>
      <Button
        variant="primary"
        disabled={disabled}
        aria-pressed={myVote === true}
        onClick={() => onVote(true)}
      >
        {myVote === true ? '찬성했어요' : '더 이야기하기'}
      </Button>
    </section>
  );
}
