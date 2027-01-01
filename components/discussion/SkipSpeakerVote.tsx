'use client';

import { Button } from '@/components/common';
import { useDiscussion } from '@/hooks/useDiscussion';

/** 발언자의 접속이 끊겼을 때 차례를 건너뛸지 정하는 투표 */
export function SkipSpeakerVote() {
  const { code, myId, discussion, nameOf, skip } = useDiscussion();
  const { speakerId, skipVote } = discussion;
  if (!skipVote || !speakerId || speakerId === myId) return null;

  const { agreeCount, neededCount, agreed } = skipVote;
  return (
    <section className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-lg bg-accent-soft px-5 py-4">
      <div className="mr-auto flex flex-col">
        <h2 className="text-heading">{nameOf(speakerId)}의 접속이 끊겼어요</h2>
        <p aria-live="polite" className="text-body-sm text-accent-text">
          {neededCount}명이 찬성하면 다음 차례로 넘어가요. 지금 찬성 {agreeCount}명
        </p>
      </div>
      <Button
        variant={agreed ? 'soft' : 'primary'}
        disabled={skip.isPending}
        onClick={() => skip.mutate({ code, speakerId, agree: !agreed })}
      >
        {agreed ? '찬성 취소' : '건너뛰기'}
      </Button>
    </section>
  );
}
