import { createContext, useContext, useState } from 'react';
import {
  addDashboardItem,
  addDashboardLink,
  endMyTurn,
  removeDashboardItem,
  removeDashboardLink,
  updateDashboardItem,
  voteMoreDiscussion,
  voteSkipSpeaker,
} from '@/apis/discussion';
import { useDashboardMutation } from '@/hooks/useDashboardMutation';
import { useDashboardQuery } from '@/hooks/useDashboardQuery';
import { useDiscussionMutation } from '@/hooks/useDiscussionMutation';
import { useDiscussionQuery } from '@/hooks/useDiscussionQuery';
import { useRemainingSeconds } from '@/hooks/useRemainingSeconds';
import { useRoomPlayersQuery } from '@/hooks/useRoomPlayersQuery';
import type { DashboardItem } from '@/types';

export interface DiscussionRoom {
  code: string;
  roomId: string;
  myId: string;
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

/** 토론 상태와 행동, 지금 보고 있는 대시보드를 한곳에 모은다. DiscussionProvider가 부른다. */
export function useDiscussionState({ code, roomId, myId }: DiscussionRoom) {
  const { data: discussion, dataUpdatedAt } = useDiscussionQuery(code);
  const { data: players = [] } = useRoomPlayersQuery(code, roomId);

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
    (d, { id, changes: { x, y, note } }) => ({
      ...d,
      // 자리와 글은 바로 옮기고, 공개 범위는 저장된 뒤에만 바꾼다. 저장에 실패했는데 숨겨진 줄 알면 안 된다.
      items: d.items.map((i) =>
        i.id === id ? { ...i, x: x ?? i.x, y: y ?? i.y, note: note ?? i.note } : i,
      ),
    }),
  );
  const remove = useDashboardMutation(code, myId, removeDashboardItem);
  const link = useDashboardMutation(code, myId, addDashboardLink);
  const unlink = useDashboardMutation(code, myId, removeDashboardLink);
  const vote = useDiscussionMutation(voteMoreDiscussion);
  const skip = useDiscussionMutation(voteSkipSpeaker);
  const endTurn = useDiscussionMutation(endMyTurn);

  // 방금 꺼낸 빈 포스트잇. 화면에 나타나면 바로 쓸 수 있게 한다.
  const [newNoteId, setNewNoteId] = useState<string | null>(null);

  const clockOffset = discussion ? Date.parse(discussion.now) - dataUpdatedAt : 0;
  const remaining = useRemainingSeconds(discussion?.endsAt ?? null, clockOffset);

  if (!discussion) return null;

  return {
    code,
    myId,
    discussion,
    remaining,
    /** 차례나 투표가 바뀔 때마다 달라지는 값 */
    turnKey,
    /** 지금 보고 있는 대시보드의 주인 */
    viewedId,
    isMine,
    dashboard,
    failed: [add, update, remove, link, unlink, vote, skip, endTurn].some((m) => m.isError),
    nameOf: (userId: string) => players.find((p) => p.user_id === userId)?.nickname ?? '나간 사람',
    view: (userId: string) => setPicked({ turnKey, userId }),
    addItem: (content: { clueId: string } | { note: string }) => {
      // 아직 저장 중인 것의 자리도 피한다.
      const taken = [...(myDashboard?.items ?? []), ...(add.isPending ? [add.variables] : [])];
      const position = nextPosition(taken);
      if ('clueId' in content) return add.mutate({ roomId, ...position, ...content });
      const id = crypto.randomUUID();
      if (!content.note) setNewNoteId(id);
      add.mutate({ roomId, ...position, id, ...content });
    },
    newNoteId,
    /** 두 장을 잇는다. 이미 이어져 있으면 끊는다. */
    toggleLink: (a: string, b: string) => {
      const existing = dashboard?.links.find(
        (l) => (l.fromId === a && l.toId === b) || (l.fromId === b && l.toId === a),
      );
      if (existing) unlink.mutate(existing);
      else link.mutate({ roomId, fromId: a, toId: b });
    },
    add,
    update,
    remove,
    vote,
    skip,
    endTurn,
  };
}

export const DiscussionContext = createContext<ReturnType<typeof useDiscussionState>>(null);

/** 진행 중인 토론의 상태와 행동. DiscussionProvider 안에서만 쓴다. */
export function useDiscussion() {
  const value = useContext(DiscussionContext);
  if (!value) throw new Error('useDiscussion은 DiscussionProvider 안에서만 쓴다');
  return value;
}
