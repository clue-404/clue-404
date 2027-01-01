'use client';

import type { ReactNode } from 'react';
import { AlbumClue } from '@/components/album/AlbumClue';
import { Button, Modal, Portrait } from '@/components/common';
import { NotebookSection } from '@/components/notebook/NotebookSection';
import { useAlbumQuery } from '@/hooks/useAlbumQuery';
import { useNotebook } from '@/hooks/useNotebook';
import { useRoomPlayersQuery } from '@/hooks/useRoomPlayersQuery';
import type { AlbumCard, NotePhase } from '@/types';
import { getPhase } from '@/utils/game';

export interface PlayerAlbumProps {
  code: string;
  roomId: string;
  /** 지금 단계. 여기서 적는 메모에 같이 남는다. */
  phase: NotePhase;
  userId: string;
  onClose: () => void;
}

/** 한 사람에 대해 내가 아는 것을 모아 보는 창. 공개한 카드와 메모, 내가 적은 수첩이 있다. */
export function PlayerAlbum({ code, roomId, phase, userId, onClose }: PlayerAlbumProps) {
  const { data: album, isError } = useAlbumQuery(code, userId);
  const { data: players = [] } = useRoomPlayersQuery(code, roomId);
  const { sectionOf, failed } = useNotebook(roomId, phase);
  const name = players.find((p) => p.user_id === userId)?.nickname ?? '나간 사람';

  const clues = (title: string, list: AlbumCard[], empty: string) => (
    <Group title={title}>
      {list.length === 0 ? (
        <p className="text-body-sm text-ink-muted">{empty}</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {list.map((clue) => (
            <AlbumClue key={clue.id} clue={clue} />
          ))}
        </ul>
      )}
    </Group>
  );

  return (
    <Modal
      onClose={onClose}
      className="relative max-w-240!"
      title={
        <span className="flex items-center gap-4 pr-20">
          <Portrait
            name={name}
            shape="avatar"
            className="size-11! bg-portrait! text-body! text-on-paper! md:size-16! md:text-heading!"
          />
          {name}의 사진첩
        </span>
      }
    >
      <Button size="sm" variant="soft" onClick={onClose} className="absolute top-6 right-6">
        닫기
      </Button>
      {(isError || failed) && (
        <p role="alert" className="text-body-sm text-warning">
          연결하지 못했어요. 잠시 후 다시 시도해요
        </p>
      )}
      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_280px]">
        <div aria-busy={!album} className="flex flex-col gap-6">
          {album && (
            <>
              {clues('모두에게 공개한 카드', album.publicClues, '모두에게 공개한 카드가 없어요.')}
              {clues('나에게 보여준 카드', album.shownClues, '나에게 보여준 카드가 없어요.')}
              {album.hidden.phase && album.hidden.count > 0 && (
                <Group title="내용을 모르는 카드">
                  <div className="flex items-center gap-4">
                    <span
                      aria-hidden
                      className="flex aspect-[3/4] w-20 items-center justify-center rounded-md bg-card-back text-title text-ink-muted"
                    >
                      ?
                    </span>
                    <p className="text-body-sm text-ink">
                      {getPhase(album.hidden.phase).phase.label}를 시작할 때 {album.hidden.count}장
                      있었어요.
                    </p>
                  </div>
                </Group>
              )}
            </>
          )}
        </div>
        <div className="flex flex-col gap-6">
          {album && (
            <Group title="공개한 메모">
              {album.publicNotes.length === 0 ? (
                <p className="text-body-sm text-ink-muted">공개한 메모가 없어요.</p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {album.publicNotes.map((note, i) => (
                    <li
                      key={i}
                      className="rounded-sm bg-paper p-3 text-body-sm [overflow-wrap:anywhere] whitespace-pre-line text-on-paper"
                    >
                      {note}
                    </li>
                  ))}
                </ul>
              )}
            </Group>
          )}
          <Group title="내 수첩" hint="나만 볼 수 있어요">
            <NotebookSection name={name} isPerson defaultOpen {...sectionOf(userId)} />
          </Group>
        </div>
      </div>
    </Modal>
  );
}

function Group({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-body font-medium">
        {title}
        {hint && <span className="ml-2 text-caption text-ink-muted">{hint}</span>}
      </h3>
      {children}
    </section>
  );
}
