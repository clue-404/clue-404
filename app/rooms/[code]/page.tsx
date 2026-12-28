'use client';

import { useRouter } from 'next/navigation';
import { use, useEffect, useState } from 'react';
import { Button, Card, CardLabel } from '@/components/common';
import { CharacterOption } from '@/components/rooms/CharacterOption';
import { EmptySeat, ParticipantRow } from '@/components/rooms/ParticipantRow';
import { MY_ID as myId, mockParticipants, mockScenario as scenario } from '@/mocks/lobby';
import type { LobbyParticipant } from '@/types';

export default function RoomPage({ params }: PageProps<'/rooms/[code]'>) {
  const code = use(params).code.toUpperCase();
  const router = useRouter();
  // 서버 연동 전: 내 선택과 준비 상태만 로컬에서 바뀐다.
  const [participants, setParticipants] = useState(mockParticipants);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  const me = participants.find((p) => p.id === myId);
  const characterName = (id: string | null) => scenario.characters.find((c) => c.id === id)?.name;
  const takenBy = (characterId: string) =>
    participants.find((p) => p.id !== myId && p.characterId === characterId)?.nickname;

  const updateMe = (patch: Partial<LobbyParticipant>) =>
    setParticipants((list) => list.map((p) => (p.id === myId ? { ...p, ...patch } : p)));

  const selectCharacter = (characterId: string) => {
    if (!me || me.ready) return;
    updateMe({ characterId: me.characterId === characterId ? null : characterId });
  };

  const emptySeats = Math.max(0, scenario.players - participants.length);
  const allReady = emptySeats === 0 && participants.every((p) => p.ready && p.characterId !== null);

  const startHint =
    emptySeats > 0
      ? `${emptySeats}명이 더 들어와야 시작할 수 있어요`
      : allReady
        ? '모두 준비됐어요'
        : '모든 참가자가 준비하면 시작할 수 있어요';

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      // 클립보드 권한이 없으면 아무것도 하지 않는다.
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-12 px-6 py-16">
      <header className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex max-w-2xl flex-col gap-3">
          <CardLabel>Room · {code}</CardLabel>
          <h1 className="text-title sm:text-display">{scenario.title}</h1>
          <p className="text-body text-ink-muted">{scenario.synopsis}</p>
          <p className="text-caption text-ink-muted">
            {scenario.players}인 · {scenario.turns}턴과 최종 투표 · 약 {scenario.minutes}분
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="font-mono text-heading tracking-widest text-ink">{code}</span>
          <Button size="sm" onClick={copyInvite}>
            {copied ? '복사했어요' : '초대 링크 복사'}
          </Button>
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section aria-labelledby="characters-heading" className="flex flex-col gap-4">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="characters-heading" className="text-heading">
              인물 선택
            </h2>
            <p className="text-caption text-ink-muted">
              {me?.ready ? '준비를 취소하면 다시 고를 수 있어요' : '맡을 인물을 하나 골라요'}
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {scenario.characters.map((c) => (
              <CharacterOption
                key={c.id}
                character={c}
                takenBy={takenBy(c.id)}
                selected={me?.characterId === c.id}
                disabled={me?.ready && me.characterId !== c.id}
                onSelect={() => selectCharacter(c.id)}
              />
            ))}
          </div>
        </section>

        <aside className="flex flex-col gap-4">
          <Card className="flex flex-col p-5">
            <h2 className="text-heading">
              참가자{' '}
              <span className="font-mono text-body text-ink-muted">
                {participants.length}/{scenario.players}
              </span>
            </h2>
            <ul className="mt-2 divide-y divide-line">
              {participants.map((p) => (
                <ParticipantRow
                  key={p.id}
                  nickname={p.nickname}
                  characterName={characterName(p.characterId)}
                  ready={p.ready}
                  isHost={p.isHost}
                  isMe={p.id === myId}
                />
              ))}
              {Array.from({ length: emptySeats }, (_, i) => (
                <EmptySeat key={i} />
              ))}
            </ul>
          </Card>

          <Card className="flex flex-col gap-3 p-5">
            <h2 className="text-heading">진행 방식</h2>
            <ul className="flex flex-col gap-2 text-body-sm text-ink-muted">
              <li>턴 {scenario.turns}번이 끝나면 범인을 투표해요.</li>
              <li>
                턴마다 개인방({scenario.rooms.join(', ')})이나 공유방으로 이동해 단서를 찾아요.
              </li>
              <li>
                턴마다 토큰 {scenario.tokensPerTurn}개를 받아요. 일반 카드는{' '}
                {scenario.cardCost.normal}개, 중요한 카드는 {scenario.cardCost.important}개가
                들어요.
              </li>
              <li>남은 토큰은 다음 턴으로 넘어가지 않아요.</li>
            </ul>
          </Card>

          <div className="flex flex-col gap-3">
            <Button disabled={!me?.characterId} onClick={() => updateMe({ ready: !me?.ready })}>
              {me?.ready ? '준비 취소' : '준비 완료'}
            </Button>
            {me?.isHost && (
              <>
                <Button
                  variant="primary"
                  disabled={!allReady}
                  // TODO: 서버 연동 후 방 상태를 '진행 중'으로 바꾸고 모든 참가자를 함께 이동시킨다.
                  onClick={() => router.push(`/rooms/${code}/story`)}
                >
                  게임 시작
                </Button>
                <p className="text-center text-caption text-ink-muted" aria-live="polite">
                  {startHint}
                </p>
              </>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}
