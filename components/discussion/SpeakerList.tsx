'use client';

import { SpeakerButton } from '@/components/discussion/SpeakerButton';
import { useDiscussion } from '@/hooks/useDiscussion';

/** 발언 순서. 누르면 그 사람의 대시보드를 본다. */
export function SpeakerList() {
  const { discussion, myId, viewedId, nameOf, view } = useDiscussion();
  const { stage, speakerIds, speakerId, nextSpeakerId, skipVote } = discussion;
  const statusOf = (id: string) => {
    if (id === speakerId) return skipVote ? '접속 끊김' : '발언 중';
    return id === nextSpeakerId ? '다음' : undefined;
  };
  return (
    <ol
      aria-label="발언 순서"
      className="grid auto-cols-fr grid-cols-2 gap-2 md:grid-flow-col md:grid-cols-none"
    >
      {speakerIds.map((id) => (
        <li key={id}>
          <SpeakerButton
            name={nameOf(id)}
            isMe={id === myId}
            speaking={id === speakerId}
            status={statusOf(id)}
            selected={id === viewedId}
            disabled={stage === 'ended' && id !== myId}
            onSelect={() => view(id)}
          />
        </li>
      ))}
    </ol>
  );
}
