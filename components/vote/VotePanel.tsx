'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { roomErrorMessage } from '@/apis/rooms';
import { Button, Modal, PlayerCard } from '@/components/common';
import { VoteStatus } from '@/components/vote/VoteStatus';
import { useMyVoteQuery } from '@/hooks/useMyVoteQuery';
import { useRoomPlayersQuery } from '@/hooks/useRoomPlayersQuery';
import { useSubmitVoteMutation } from '@/hooks/useSubmitVoteMutation';
import type { ScenarioCharacter } from '@/types';
import { everyoneVoted } from '@/utils/vote';

/** 다른 참가자의 제출을 확인하는 간격(ms) */
const STATUS_INTERVAL = 2000;

export interface VotePanelProps {
  code: string;
  roomId: string;
  myId: string;
  /** 지목할 수 있는 인물 */
  characters: ScenarioCharacter[];
}

/**
 * 범인 후보 목록과 제출. 한 번 내면 바꿀 수 없어서 확인을 한 번 거친다.
 * 모두 내면 진상 공개로 넘어간다.
 */
export function VotePanel({ code, roomId, myId, characters }: VotePanelProps) {
  const router = useRouter();
  const { data: players = [] } = useRoomPlayersQuery(code, roomId, {
    refetchInterval: STATUS_INTERVAL,
  });
  const { data: votedId = null } = useMyVoteQuery(code, roomId);
  const submit = useSubmitVoteMutation();
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);

  const submitted = votedId !== null;
  const selectedId = votedId ?? pickedId;
  const selected = characters.find((c) => c.id === selectedId);
  const myCharacterId = players.find((p) => p.user_id === myId)?.character_id;

  const done = everyoneVoted(players);
  useEffect(() => {
    if (done) router.replace(`/rooms/${code}/result`);
  }, [done, code, router]);

  if (characters.length === 0) {
    return <p className="text-body-sm text-ink-muted">아직 등장인물이 준비되지 않은 이야기예요</p>;
  }

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        {characters.map((c) => (
          <PlayerCard
            key={c.id}
            name={c.name}
            role={c.role}
            player={players.find((p) => p.character_id === c.id)?.nickname}
            isMe={c.id === myCharacterId}
            selected={c.id === selectedId}
            onSelect={submitted ? undefined : () => setPickedId(c.id)}
          />
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button
          variant="primary"
          disabled={!selected || submitted}
          onClick={() => {
            submit.reset();
            setConfirming(true);
          }}
        >
          {selected && !submitted ? `${selected.name}을(를) 범인으로 지목하기` : '범인 지목하기'}
        </Button>
        {submitted && (
          <p className="text-body-sm text-ink-muted" aria-live="polite">
            {selected ? `${selected.name}을(를) 지목했어요. ` : '제출했어요. '}
            {done ? '진상 공개로 넘어가요.' : '다른 사람들을 기다리는 중이에요.'}
          </p>
        )}
      </div>

      <VoteStatus players={players} myId={myId} />

      {confirming && selected && !submitted && (
        <Modal
          title={`${selected.name}을(를) 범인으로 지목할까요?`}
          onClose={submit.isPending ? undefined : () => setConfirming(false)}
        >
          <p className="-mt-2 text-body-sm text-ink-muted">한 번 제출하면 바꿀 수 없어요.</p>
          <div className="flex flex-col gap-2">
            <Button
              variant="primary"
              disabled={submit.isPending}
              onClick={() =>
                submit.mutate(
                  { code, characterId: selected.id },
                  { onSuccess: () => setConfirming(false) },
                )
              }
            >
              지목하기
            </Button>
            <Button disabled={submit.isPending} onClick={() => setConfirming(false)}>
              다시 고르기
            </Button>
            {submit.isError && (
              <p role="alert" className="text-center text-body-sm text-accent-text">
                {roomErrorMessage(submit.error)}
              </p>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}
