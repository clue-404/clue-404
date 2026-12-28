'use client';

import { useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { Button, Card } from '@/components/common';
import { CharacterOption } from '@/components/rooms/CharacterOption';
import { EmptySeat, ParticipantRow } from '@/components/rooms/ParticipantRow';
import { useRoomPlayersQuery } from '@/hooks/useRoomPlayersQuery';
import { mockScenario } from '@/mocks/lobby';

export interface WaitingRoomPanelProps {
  code: string;
  roomId: string;
  myId: string;
  maxPlayers: number;
  /** 참가자 카드 아래에 보여줄 진행 방식 안내 */
  rules: ReactNode;
}

/** 대기실의 인물 선택, 참가자 목록, 준비·시작 버튼 */
export function WaitingRoomPanel({ code, roomId, myId, maxPlayers, rules }: WaitingRoomPanelProps) {
  const router = useRouter();
  const { data: players = [] } = useRoomPlayersQuery(code, roomId);

  // TODO: 인물 선택과 준비 상태는 아직 저장하지 않는다. 내 화면에서만 바뀐다.
  const [myCharacterId, setMyCharacterId] = useState<string | null>(null);
  const [myReady, setMyReady] = useState(false);

  const me = players.find((p) => p.user_id === myId);
  const characters = mockScenario.characters;
  const characterName = (id: string | null) => characters.find((c) => c.id === id)?.name;

  const selectCharacter = (characterId: string) => {
    if (myReady) return;
    setMyCharacterId((current) => (current === characterId ? null : characterId));
  };

  const emptySeats = Math.max(0, maxPlayers - players.length);
  const startHint = emptySeats > 0 ? `빈 자리가 ${emptySeats}개 있어요` : '모두 모였어요';

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <section aria-labelledby="characters-heading" className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="characters-heading" className="text-heading">
            인물 선택
          </h2>
          <p className="text-caption text-ink-muted">
            {myReady ? '준비를 취소하면 다시 고를 수 있어요' : '맡을 인물을 하나 골라요'}
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {characters.map((c) => (
            <CharacterOption
              key={c.id}
              character={c}
              selected={myCharacterId === c.id}
              disabled={myReady && myCharacterId !== c.id}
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
              {players.length}/{maxPlayers}
            </span>
          </h2>
          <ul className="mt-2 divide-y divide-line">
            {players.map((p) => {
              const isMe = p.user_id === myId;
              return (
                <ParticipantRow
                  key={p.user_id}
                  nickname={p.nickname}
                  characterName={isMe ? characterName(myCharacterId) : undefined}
                  ready={isMe && myReady}
                  isHost={p.is_host}
                  isMe={isMe}
                />
              );
            })}
            {Array.from({ length: emptySeats }, (_, i) => (
              <EmptySeat key={i} />
            ))}
          </ul>
        </Card>

        {rules}

        <div className="flex flex-col gap-3">
          <Button disabled={!myCharacterId} onClick={() => setMyReady((r) => !r)}>
            {myReady ? '준비 취소' : '준비 완료'}
          </Button>
          {me?.is_host && (
            <>
              {/* TODO: 게임 시작은 아직 주소로만 이동한다. 단계 진행을 DB와 연결할 때 바꾼다. */}
              <Button variant="primary" onClick={() => router.push(`/rooms/${code}/story`)}>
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
  );
}
