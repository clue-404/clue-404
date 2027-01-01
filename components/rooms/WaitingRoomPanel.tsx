'use client';

import { useState } from 'react';
import { roomErrorMessage } from '@/apis/rooms';
import { Button } from '@/components/common';
import { CharacterDetailModal } from '@/components/rooms/CharacterDetailModal';
import { CharacterOption } from '@/components/rooms/CharacterOption';
import { EmptySeat, ParticipantSeat } from '@/components/rooms/ParticipantSeat';
import { useRoomPlayersQuery } from '@/hooks/useRoomPlayersQuery';
import { useRoomState } from '@/hooks/useRoomState';
import { useSelectCharacterMutation } from '@/hooks/useSelectCharacterMutation';
import { useStartGameMutation } from '@/hooks/useStartGameMutation';
import type { ScenarioCharacter } from '@/types';

export interface WaitingRoomPanelProps {
  code: string;
  roomId: string;
  myId: string;
  maxPlayers: number;
  characters: ScenarioCharacter[];
}

/** 대기실의 인물 선택, 참가자, 준비·시작 버튼 */
export function WaitingRoomPanel({
  code,
  roomId,
  myId,
  maxPlayers,
  characters,
}: WaitingRoomPanelProps) {
  const { data: players = [] } = useRoomPlayersQuery(code, roomId);
  const { onlineIds } = useRoomState({ code, roomId, myId });
  const selectCharacter = useSelectCharacterMutation();
  const startGame = useStartGameMutation();

  // TODO: 준비 상태는 아직 저장하지 않는다. 내 화면에서만 바뀐다.
  const [myReady, setMyReady] = useState(false);
  const [openCharacterId, setOpenCharacterId] = useState<string | null>(null);

  const me = players.find((p) => p.user_id === myId);
  const myCharacterId = me?.character_id ?? null;
  const openCharacter = characters.find((c) => c.id === openCharacterId);

  const characterById = new Map(characters.map((c) => [c.id, c]));
  /** 다른 참가자가 고른 인물 id → 그 참가자의 닉네임 */
  const takenBy = new Map(
    players.flatMap((p) =>
      p.character_id && p.user_id !== myId ? [[p.character_id, p.nickname] as const] : [],
    ),
  );

  const emptySeats = Math.max(0, maxPlayers - players.length);
  const startHint = startGame.isError
    ? roomErrorMessage(startGame.error)
    : emptySeats > 0
      ? `빈 자리가 ${emptySeats}개 있어요`
      : '모두 모였어요';

  const closeCharacter = () => {
    if (selectCharacter.isPending) return;
    selectCharacter.reset();
    setOpenCharacterId(null);
  };

  /** 고른 인물을 다시 누르면 해제한다. 저장되면 창을 닫는다. */
  const toggleCharacter = (characterId: string) =>
    selectCharacter.mutate(
      { code, characterId: myCharacterId === characterId ? null : characterId },
      { onSuccess: () => setOpenCharacterId(null) },
    );

  return (
    <>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section aria-labelledby="characters-heading" className="flex flex-col gap-4">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="characters-heading" className="text-heading">
              등장인물 파일
            </h2>
            {characters.length > 0 && (
              <p className="text-caption text-ink-muted">
                {myReady ? '준비를 취소하면 다시 고를 수 있어요' : '파일을 눌러 소개를 보고 골라요'}
              </p>
            )}
          </div>
          {characters.length === 0 && (
            <p className="text-body-sm text-ink-muted">아직 등장인물이 준비되지 않은 이야기예요</p>
          )}
          <div className="grid grid-cols-2 gap-x-3 gap-y-5 pt-2 sm:grid-cols-3 2xl:grid-cols-5">
            {characters.map((c, i) => (
              <CharacterOption
                key={c.id}
                character={c}
                number={i + 1}
                takenBy={takenBy.get(c.id)}
                selected={myCharacterId === c.id}
                onOpen={() => setOpenCharacterId(c.id)}
              />
            ))}
          </div>
        </section>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <section
            aria-labelledby="players-heading"
            className="rounded-lg border border-line bg-surface p-5"
          >
            <h2 id="players-heading" className="text-heading">
              참가자{' '}
              <span className="font-mono text-body text-ink-muted">
                {players.length}/{maxPlayers}
              </span>
            </h2>
            <ul className="mt-4 grid grid-cols-4 justify-items-center gap-y-4">
              {players.map((p) => {
                const isMe = p.user_id === myId;
                const character = p.character_id ? characterById.get(p.character_id) : undefined;
                return (
                  <li key={p.user_id}>
                    <ParticipantSeat
                      nickname={p.nickname}
                      characterName={character?.name}
                      characterPortrait={character?.portrait}
                      ready={isMe && myReady}
                      isHost={p.is_host}
                      isMe={isMe}
                      online={isMe || !onlineIds || onlineIds.has(p.user_id)}
                    />
                  </li>
                );
              })}
              {Array.from({ length: emptySeats }, (_, i) => (
                <li key={`empty-${i}`}>
                  <EmptySeat />
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>

      <div className="sticky bottom-0 -mx-6 border-t border-line bg-bg/95 py-4 pr-6 pl-32 backdrop-blur lg:pl-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
          {me?.is_host && (
            <p className="text-caption text-ink-muted sm:mr-auto" aria-live="polite">
              {startHint}
            </p>
          )}
          <Button disabled={!myCharacterId} onClick={() => setMyReady((r) => !r)}>
            {myReady ? '준비 취소' : '준비 완료'}
          </Button>
          {me?.is_host && (
            // 시작하면 모든 참가자의 화면이 사건 개요로 넘어간다(PhaseSync).
            <Button
              variant="primary"
              disabled={startGame.isPending}
              onClick={() => startGame.mutate({ code })}
            >
              게임 시작
            </Button>
          )}
        </div>
      </div>

      {openCharacter && (
        <CharacterDetailModal
          character={openCharacter}
          selected={myCharacterId === openCharacter.id}
          locked={myReady}
          takenBy={takenBy.get(openCharacter.id)}
          pending={selectCharacter.isPending}
          error={selectCharacter.isError ? roomErrorMessage(selectCharacter.error) : undefined}
          onToggle={() => toggleCharacter(openCharacter.id)}
          onClose={closeCharacter}
        />
      )}
    </>
  );
}
