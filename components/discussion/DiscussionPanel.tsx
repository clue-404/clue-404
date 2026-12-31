'use client';

import Image from 'next/image';
import { useState } from 'react';
import {
  addDashboardItem,
  addDashboardLink,
  endMyTurn,
  removeDashboardItem,
  removeDashboardLink,
  updateDashboardItem,
  voteMoreDiscussion,
} from '@/apis/discussion';
import { Button, ButtonLink, Modal } from '@/components/common';
import { DashboardBoard } from '@/components/discussion/DashboardBoard';
import { DashboardTray } from '@/components/discussion/DashboardTray';
import { DiscussionBar } from '@/components/discussion/DiscussionBar';
import { MoreDiscussionVote } from '@/components/discussion/MoreDiscussionVote';
import { SpeakerButton } from '@/components/discussion/SpeakerButton';
import { Notebook } from '@/components/notebook/Notebook';
import { useDashboardMutation } from '@/hooks/useDashboardMutation';
import { useDashboardQuery } from '@/hooks/useDashboardQuery';
import { useDiscussionMutation } from '@/hooks/useDiscussionMutation';
import { useDiscussionQuery } from '@/hooks/useDiscussionQuery';
import { useRemainingSeconds } from '@/hooks/useRemainingSeconds';
import { useRoomPlayersQuery } from '@/hooks/useRoomPlayersQuery';
import type { DashboardItem, Round } from '@/types';
import { getPhase, phaseHref } from '@/utils/game';

export interface DiscussionPanelProps {
  code: string;
  roomId: string;
  myId: string;
  round: Round;
}

/** 새로 올린 것을 놓을 자리. 왼쪽 위부터 보면서 비어 있는 곳을 고른다. */
function nextPosition(items: Pick<DashboardItem, 'x' | 'y'>[]) {
  const slots = Array.from({ length: 12 }, (_, i) => ({
    x: 14 + (i % 4) * 24,
    y: 18 + Math.floor(i / 4) * 30,
  }));
  const crowd = (slot: { x: number; y: number }) =>
    items.filter((i) => Math.abs(i.x - slot.x) < 12 && Math.abs(i.y - slot.y) < 15).length;
  // 빈 곳이 없으면 가장 덜 겹치는 곳에 놓는다.
  return slots.reduce((best, slot) => (crowd(slot) < crowd(best) ? slot : best));
}

/** 토론 화면의 발언 순서·대시보드·투표 */
export function DiscussionPanel({ code, roomId, myId, round }: DiscussionPanelProps) {
  const { phase, next } = getPhase(round === 1 ? 'discussion-1' : 'discussion-2');
  const { data: discussion, dataUpdatedAt } = useDiscussionQuery(code);
  const { data: players = [] } = useRoomPlayersQuery(code, roomId);
  const [openedId, setOpenedId] = useState<string | null>(null);

  // 고른 대시보드는 그 차례 동안만 유지한다. 차례가 바뀌면 다시 발언자의 것을 보여준다.
  const turnKey = `${discussion?.lap}-${discussion?.stage}-${discussion?.speakerId}`;
  const [picked, setPicked] = useState<{ turnKey: string; userId: string } | null>(null);
  const viewedId = picked?.turnKey === turnKey ? picked.userId : (discussion?.speakerId ?? myId);
  const isMine = viewedId === myId;

  const { data: dashboard } = useDashboardQuery(code, viewedId, isMine);
  // 남의 대시보드를 보면서도 수첩에서 내 것에 올릴 수 있어서 따로 읽어 둔다.
  const { data: myDashboard } = useDashboardQuery(code, myId, true);
  const add = useDashboardMutation(code, myId, addDashboardItem);
  const update = useDashboardMutation(
    code,
    myId,
    updateDashboardItem,
    (d, { id, changes: { x, y } }) => ({
      ...d,
      // 자리는 바로 옮기고, 공개 범위는 저장된 뒤에만 바꾼다. 저장에 실패했는데 숨겨진 줄 알면 안 된다.
      items: d.items.map((i) => (i.id === id ? { ...i, x: x ?? i.x, y: y ?? i.y } : i)),
    }),
  );
  // 보고 있던 것이 숨겨지거나 치워지면 창도 닫힌다.
  const opened = dashboard?.items.find((i) => i.id === openedId);
  const remove = useDashboardMutation(code, myId, removeDashboardItem);
  const link = useDashboardMutation(code, myId, addDashboardLink);
  const unlink = useDashboardMutation(code, myId, removeDashboardLink);
  const vote = useDiscussionMutation(voteMoreDiscussion);
  const endTurn = useDiscussionMutation(endMyTurn);
  // 확인 창을 띄운 차례. 그 사이에 시간이 다 되면 창도 닫힌다.
  const [endingTurnKey, setEndingTurnKey] = useState<string | null>(null);

  const clockOffset = discussion ? Date.parse(discussion.now) - dataUpdatedAt : 0;
  const remaining = useRemainingSeconds(discussion?.endsAt ?? null, clockOffset);

  if (!discussion || discussion.round !== round) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-2 px-6">
        <h1 className="text-title">{phase.label}</h1>
        <p className="text-body text-ink-muted">
          {discussion && discussion.round > round
            ? '이미 끝난 토론이에요.'
            : '아직 시작하지 않았어요. 시작하면 바로 열려요.'}
        </p>
      </main>
    );
  }

  const nameOf = (userId: string) =>
    players.find((p) => p.user_id === userId)?.nickname ?? '나간 사람';
  const otherPlayers = players
    .filter((p) => p.user_id !== myId)
    .map((p) => ({ id: p.user_id, name: p.nickname }));
  const { stage, speakerId, nextSpeakerId } = discussion;
  const status = {
    speaking: speakerId === myId ? '내 차례' : `${speakerId && nameOf(speakerId)} 발언`,
    voting: '추가 토론 투표',
    ended: '토론이 끝났어요',
  }[stage];
  const failed = [add, update, remove, link, unlink, vote, endTurn].some((m) => m.isError);

  const view = (userId: string) => setPicked({ turnKey, userId });
  const addItem = (content: { clueId: string } | { note: string }) => {
    // 아직 저장 중인 것의 자리도 피한다.
    const taken = [...(myDashboard?.items ?? []), ...(add.isPending ? [add.variables] : [])];
    add.mutate({ roomId, ...nextPosition(taken), ...content });
  };
  const toggleLink = (a: string, b: string) => {
    const existing = dashboard?.links.find(
      (l) => (l.fromId === a && l.toId === b) || (l.fromId === b && l.toId === a),
    );
    if (existing) unlink.mutate(existing);
    else link.mutate({ roomId, fromId: a, toId: b });
  };

  return (
    <>
      <DiscussionBar
        label={phase.label}
        status={status}
        remaining={remaining}
        lap={discussion.lap}
      />

      <div className="flex flex-1 md:gap-4 md:py-5 md:pr-4 xl:gap-6 xl:pr-6">
        <main className="flex flex-1 flex-col gap-4 px-6 py-5 md:min-w-0 md:py-0 md:pr-0">
          <ol
            aria-label="발언 순서"
            className="grid auto-cols-fr grid-cols-2 gap-2 md:grid-flow-col md:grid-cols-none"
          >
            {discussion.speakerIds.map((id) => (
              <li key={id}>
                <SpeakerButton
                  name={nameOf(id)}
                  isMe={id === myId}
                  speaking={id === speakerId}
                  status={id === speakerId ? '발언 중' : id === nextSpeakerId ? '다음' : undefined}
                  selected={id === viewedId}
                  disabled={stage === 'ended' && id !== myId}
                  onSelect={() => view(id)}
                />
              </li>
            ))}
          </ol>

          {stage === 'voting' && (
            <MoreDiscussionVote
              discussion={discussion}
              disabled={vote.isPending}
              onVote={(agree) => vote.mutate({ code, agree })}
            />
          )}

          <div className="flex min-h-8 items-center gap-4">
            <h2 className="text-heading">
              {isMine ? '내 대시보드' : `${nameOf(viewedId)}의 대시보드`}
            </h2>
            {isMine && speakerId === myId && (
              <p className="text-body-sm text-accent-text">
                모두의 화면에 내 대시보드가 먼저 열려요. &lsquo;나만 보임&rsquo;은 남에게 보이지
                않아요.
              </p>
            )}
            <div className="ml-auto flex gap-2">
              {speakerId === myId && (
                <Button
                  size="sm"
                  variant="primary"
                  disabled={endTurn.isPending}
                  onClick={() => setEndingTurnKey(turnKey)}
                >
                  발언 끝내기
                </Button>
              )}
              {!isMine && (
                <Button size="sm" variant="soft" onClick={() => view(myId)}>
                  내 대시보드로
                </Button>
              )}
              {/* TODO: 단계 넘기기가 DB와 연결되면 자동으로 이동하고 이 링크는 지운다. */}
              {next && (
                <ButtonLink href={phaseHref(code, next)} size="sm" variant="ghost">
                  다음: {next.label}
                </ButtonLink>
              )}
            </div>
          </div>

          {dashboard ? (
            <DashboardBoard
              // 다른 사람의 판으로 넘어가면 끌던 카드나 잇던 선을 잊는다.
              key={viewedId}
              dashboard={dashboard}
              onOpen={(item) => setOpenedId(item.id)}
              empty={isMine ? '카드와 메모를 올려 추리를 정리해요.' : '아직 보여준 카드가 없어요.'}
              edit={
                isMine
                  ? {
                      onChange: (id, changes) => update.mutate({ id, changes }),
                      onToggleLink: toggleLink,
                      onRemove: (id) => remove.mutate({ id }),
                      savingId:
                        update.isPending && update.variables.changes.isPublic !== undefined
                          ? update.variables.id
                          : undefined,
                    }
                  : undefined
              }
            />
          ) : (
            <div aria-busy className="min-h-96 flex-1 rounded-lg bg-surface" />
          )}

          {failed && (
            <p role="alert" className="text-body-sm text-warning">
              저장하지 못했어요. 잠시 후 다시 시도해요
            </p>
          )}
          {isMine && dashboard?.unplacedClues && (
            <DashboardTray
              unplacedClues={dashboard.unplacedClues}
              disabled={add.isPending}
              onAddClue={(clueId) => addItem({ clueId })}
              onAddNote={(note) => addItem({ note })}
            />
          )}
        </main>
        <Notebook
          roomId={roomId}
          phase={round === 1 ? 'discussion-1' : 'discussion-2'}
          people={otherPlayers}
          onPlace={(note) => addItem({ note })}
        />
      </div>

      {speakerId === myId && endingTurnKey === turnKey && (
        <Modal title="발언을 끝낼까요?" onClose={() => setEndingTurnKey(null)}>
          <p className="text-body-sm text-ink-muted">
            {nextSpeakerId
              ? `바로 ${nameOf(nextSpeakerId)}의 차례가 돼요. 남은 시간은 돌려받을 수 없어요.`
              : '바로 추가 토론 투표로 넘어가요. 남은 시간은 돌려받을 수 없어요.'}
          </p>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setEndingTurnKey(null)}>
              계속 말하기
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setEndingTurnKey(null);
                endTurn.mutate({ code });
              }}
            >
              발언 끝내기
            </Button>
          </div>
        </Modal>
      )}

      {opened && (
        <Modal title={opened.clue?.title ?? '메모'} onClose={() => setOpenedId(null)}>
          {opened.clue?.imagePath && (
            <div className="relative h-56 w-full shrink-0">
              {/* 이야기를 만든 사람이 올린 그림이라 크기와 주소를 미리 알 수 없다. */}
              <Image
                src={opened.clue.imagePath}
                alt=""
                fill
                unoptimized
                className="object-contain"
              />
            </div>
          )}
          <p className="text-body whitespace-pre-line text-ink">
            {opened.clue?.body ?? opened.note}
          </p>
          <Button variant="soft" onClick={() => setOpenedId(null)}>
            닫기
          </Button>
        </Modal>
      )}
    </>
  );
}
