'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useSyncExternalStore, type FormEvent } from 'react';
import { roomErrorMessage } from '@/apis/rooms';
import { Button, ButtonLink, Modal, TextField } from '@/components/common';
import { NICKNAME_MAX_LENGTH } from '@/constants';
import { useJoinRoomMutation } from '@/hooks/useJoinRoomMutation';
import { loadNickname, nicknameError, saveNickname } from '@/utils/nickname';

const subscribeNothing = () => () => {};

/** 아직 참가하지 않은 방에 들어오면 닉네임을 받고 참가시킨다. */
export function JoinRoomModal({ code }: { code: string }) {
  const router = useRouter();
  const joinRoom = useJoinRoomMutation();
  // 지난번 닉네임은 브라우저에만 있다. 서버에서 그릴 때는 빈 값이고, 브라우저에서 채운다.
  const savedNickname = useSyncExternalStore(subscribeNothing, loadNickname, () => '');
  const [draft, setDraft] = useState<string | null>(null);
  const nickname = draft ?? savedNickname;
  const [touched, setTouched] = useState(false);

  const error = touched ? nicknameError(nickname) : undefined;
  const failure = joinRoom.isError ? joinRoom.error : undefined;
  const cannotJoin = ['room_not_found', 'room_started', 'room_full'].includes(
    (failure as { message?: string } | undefined)?.message ?? '',
  );

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (nicknameError(nickname)) return;
    const name = nickname.trim();
    joinRoom.mutate(
      { code, nickname: name },
      {
        onSuccess: () => {
          saveNickname(name);
          router.refresh();
        },
      },
    );
  };

  return (
    <Modal
      label={`ROOM · ${code}`}
      title={cannotJoin ? '들어갈 수 없는 방이에요' : '닉네임을 정해요'}
    >
      {cannotJoin ? (
        <>
          <p role="alert" className="text-body-sm text-ink-muted">
            {roomErrorMessage(failure)}
          </p>
          <ButtonLink href="/">로비로 가기</ButtonLink>
        </>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-4">
          <TextField
            label="닉네임"
            placeholder="다른 참가자에게 보일 이름"
            maxLength={NICKNAME_MAX_LENGTH}
            autoFocus
            value={nickname}
            onChange={(e) => setDraft(e.target.value)}
            error={error}
          />
          {failure && (
            <p role="alert" className="text-body-sm text-accent-text">
              {roomErrorMessage(failure)}
            </p>
          )}
          <Button type="submit" variant="primary" disabled={joinRoom.isPending}>
            입장하기
          </Button>
          <Link href="/" className="text-center text-caption text-ink-muted hover:text-ink">
            로비로 돌아가기
          </Link>
        </form>
      )}
    </Modal>
  );
}
