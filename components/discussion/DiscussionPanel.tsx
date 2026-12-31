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

/** 새로 올린 것이 겹치지 않도록 왼쪽 위부터 차례로 놓는다. */
function nextPosition(count: number) {
  return { x: 14 + (count % 4) * 24, y: 18 + (Math.floor(count / 4) % 3) * 30 };
}

/** 토론 화면의 발언 순서·대시보드·투표 */
export function DiscussionPanel({ code, roomId, myId, round }: DiscussionPanelProps) {
  const { phase, next } = getPhase(round === 1 ? 'discussion-1' : 'discussion-2');
  const { data: discussion, dataUpdatedAt } = useDiscussionQuery(code);
  const { data: players = [] } = useRoomPlayersQuery(code, roomId);
  const [opened, setOpened] = useState<DashboardItem | null>(null);

  // 고른 대시보드는 그 차례 동안만 유지한다. 차례가 바뀌면 다시 발언자의 것을 보여준다.
  const turnKey = `${discussion?.lap}-${discussion?.stage}-${discussion?.speakerId}`;
  const [picked, setPicked] = useState<{ turnKey: string; userId: string } | null>(null);
  const viewedId = picked?.turnKey === turnKey ? picked.userId : (discussion?.speakerId ?? myId);
  const isMine = viewedId === myId;

  const { data: dashboard } = useDashboardQuery(code, viewedId, isMine);
  const add = useDashboardMutation(code, myId, addDashboardItem);
  const update = useDashboardMutation(code, myId, updateDashboardItem, (d, { id, changes }) => ({
    ...d,
    items: d.items.map((i) => (i.id === id ? { ...i, ...changes } : i)),
  }));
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
  const { stage, speakerId, nextSpeakerId } = discussion;
  const status = {
    speaking: speakerId === myId ? '내 차례' : `${speakerId && nameOf(speakerId)} 발언`,
    voting: '추가 토론 투표',
    ended: '토론이 끝났어요',
  }[stage];
  const failed = [add, update, remove, link, unlink, vote, endTurn].some((m) => m.isError);

  const view = (userId: string) => setPicked({ turnKey, userId });
  const addItem = (content: { clueId: string } | { note: string }) =>
    add.mutate({ roomId, ...nextPosition(dashboard?.items.length ?? 0), ...content });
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

      <main className="flex flex-1 flex-col gap-4 px-6 py-5">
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
              지금 모두가 보고 있어요. &lsquo;나만 보임&rsquo;은 남에게 보이지 않아요.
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
            onOpen={setOpened}
            empty={isMine ? '카드와 메모를 올려 추리를 정리해요.' : '아직 보여준 카드가 없어요.'}
            edit={
              isMine
                ? {
                    onChange: (id, changes) => update.mutate({ id, changes }),
                    onToggleLink: toggleLink,
                    onRemove: (id) => remove.mutate({ id }),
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
        <Modal title={opened.clue?.title ?? '메모'} onClose={() => setOpened(null)}>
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
          <Button variant="soft" onClick={() => setOpened(null)}>
            닫기
          </Button>
        </Modal>
      )}
    </>
  );
}
