'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Button, Card, CardLabel, TextField } from '@/components/common';
import { ScenarioOption } from '@/components/home/ScenarioOption';
import {
  NICKNAME_MAX_LENGTH,
  NICKNAME_MIN_LENGTH,
  ROOM_CODE_LENGTH,
  ROOM_CODE_PATTERN,
} from '@/constants';
import type { RoomErrorCode } from '@/apis/rooms';
import { useCreateRoomMutation } from '@/hooks/useCreateRoomMutation';
import { useJoinRoomMutation } from '@/hooks/useJoinRoomMutation';
import { mockScenarioList as scenarios } from '@/mocks/scenarios';

function nicknameError(nickname: string) {
  const n = nickname.trim();
  if (!n) return '닉네임을 입력해요';
  if (n.length < NICKNAME_MIN_LENGTH || n.length > NICKNAME_MAX_LENGTH)
    return `닉네임은 ${NICKNAME_MIN_LENGTH}~${NICKNAME_MAX_LENGTH}자로 정해요`;
  return undefined;
}

const ROOM_ERROR_MESSAGES: Partial<Record<RoomErrorCode, string>> = {
  invalid_nickname: `닉네임은 ${NICKNAME_MIN_LENGTH}~${NICKNAME_MAX_LENGTH}자로 정해요`,
  scenario_not_found: '선택한 시나리오를 찾지 못했어요',
  room_not_found: '그 코드의 방이 없어요. 코드를 다시 확인해요',
  room_started: '이미 게임이 시작된 방이에요',
  room_full: '방 인원이 다 찼어요',
};

function roomErrorMessage(error: unknown) {
  const { status, message } = (error ?? {}) as { status?: number; message?: string };
  if (status === 429) return '요청이 너무 많아요. 잠시 후 다시 시도해요';
  return (
    ROOM_ERROR_MESSAGES[message as RoomErrorCode] ?? '접속하지 못했어요. 잠시 후 다시 시도해요'
  );
}

export default function Home() {
  const router = useRouter();
  const createRoomMutation = useCreateRoomMutation();
  const joinRoomMutation = useJoinRoomMutation();
  const isPending = createRoomMutation.isPending || joinRoomMutation.isPending;
  const [nickname, setNickname] = useState('');
  const [scenarioId, setScenarioId] = useState(scenarios[0]?.id ?? '');
  const [code, setCode] = useState('');
  const [nicknameTouched, setNicknameTouched] = useState(false);
  const [codeTouched, setCodeTouched] = useState(false);

  const nickErr = nicknameTouched ? nicknameError(nickname) : undefined;
  const codeErr =
    codeTouched && !ROOM_CODE_PATTERN.test(code) ? '방 코드는 영문과 숫자 4자리예요' : undefined;

  const createRoom = () => {
    setNicknameTouched(true);
    if (nicknameError(nickname) || !scenarioId) return;
    joinRoomMutation.reset();
    createRoomMutation.mutate(
      { scenarioId, nickname: nickname.trim() },
      { onSuccess: (roomCode) => router.push(`/rooms/${roomCode}`) },
    );
  };

  const joinRoom = (e: FormEvent) => {
    e.preventDefault();
    setNicknameTouched(true);
    setCodeTouched(true);
    if (nicknameError(nickname) || !ROOM_CODE_PATTERN.test(code)) return;
    createRoomMutation.reset();
    joinRoomMutation.mutate(
      { code, nickname: nickname.trim() },
      { onSuccess: (roomCode) => router.push(`/rooms/${roomCode}`) },
    );
  };

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-12 px-6 py-16">
      <header className="flex flex-col gap-3">
        <CardLabel>Murder mystery</CardLabel>
        <h1 className="text-title sm:text-display">오늘 밤, 누가 범인인가</h1>
        <p className="text-body text-ink-muted">
          인물을 맡아 단서를 모으고, 토론하고, 마지막에 범인을 지목해요.
        </p>
      </header>

      <TextField
        label="닉네임"
        placeholder="다른 참가자에게 보일 이름"
        maxLength={NICKNAME_MAX_LENGTH}
        value={nickname}
        onChange={(e) => setNickname(e.target.value)}
        onBlur={() => nickname && setNicknameTouched(true)}
        error={nickErr}
      />

      <section aria-labelledby="create-heading" className="flex flex-col gap-4">
        <h2 id="create-heading" className="text-heading">
          새 방 만들기
        </h2>
        <div role="radiogroup" aria-label="시나리오" className="flex flex-col gap-3">
          {scenarios.map((s) => (
            <ScenarioOption
              key={s.id}
              scenario={s}
              selected={s.id === scenarioId}
              onSelect={() => setScenarioId(s.id)}
            />
          ))}
        </div>
        <Button variant="primary" onClick={createRoom} disabled={!scenarioId || isPending}>
          방 만들기
        </Button>
        {createRoomMutation.isError && (
          <p role="alert" className="text-body-sm text-accent-text">
            {roomErrorMessage(createRoomMutation.error)}
          </p>
        )}
      </section>

      <div className="flex items-center gap-4" aria-hidden>
        <span className="h-px flex-1 bg-line" />
        <span className="text-caption text-ink-muted">또는</span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <section aria-labelledby="join-heading">
        <Card className="flex flex-col gap-4">
          <h2 id="join-heading" className="text-heading">
            코드로 참가하기
          </h2>
          <form onSubmit={joinRoom} className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <TextField
              label="방 코드"
              placeholder="예: K7Q2"
              hint="방장에게 받은 4자리 코드"
              maxLength={ROOM_CODE_LENGTH}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
              error={codeErr}
              className="flex-1"
            />
            <Button type="submit" className="sm:mt-[26px]" disabled={isPending}>
              참가하기
            </Button>
          </form>
          {joinRoomMutation.isError && (
            <p role="alert" className="text-body-sm text-accent-text">
              {roomErrorMessage(joinRoomMutation.error)}
            </p>
          )}
        </Card>
      </section>
    </main>
  );
}
