'use client';

import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { messageErrorMessage } from '@/apis/messages';
import { Button } from '@/components/common';
import { ChatMessageItem } from '@/components/rooms/ChatMessageItem';
import { MESSAGE_MAX_LENGTH } from '@/constants';
import { useRoomMessagesQuery } from '@/hooks/useRoomMessagesQuery';
import { useSendMessageMutation } from '@/hooks/useSendMessageMutation';

export interface ChatPanelProps {
  code: string;
  roomId: string;
  myId: string;
}

/** 채팅 메시지 목록과 입력창 */
export function ChatPanel({ code, roomId, myId }: ChatPanelProps) {
  const inputId = useId();
  const [draft, setDraft] = useState('');
  const send = useSendMessageMutation();
  const { data, hasNextPage, isFetching, isFetchNextPageError, fetchNextPage } =
    useRoomMessagesQuery(code, roomId);

  // 받은 묶음은 최신순이라, 화면에는 뒤집어서 오래된 것부터 보여준다.
  const messages = (data?.pages.flatMap((page) => page.messages) ?? []).toReversed();

  const listRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const canLoadOlder = hasNextPage && !isFetching && !isFetchNextPageError;

  // 맨 위까지 올리면 이전 대화를 불러온다.
  useEffect(() => {
    if (!canLoadOlder || !topRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void fetchNextPage();
      },
      { root: listRef.current },
    );
    observer.observe(topRef.current);
    return () => observer.disconnect();
  }, [canLoadOlder, fetchNextPage]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const body = draft.trim();
    if (!body || send.isPending) return;
    setDraft('');
    send.mutate(
      { code, body },
      {
        onSuccess: () => listRef.current?.scrollTo({ top: 0 }),
        // 실패하면 쓴 내용을 되돌린다. 그사이 새로 쓴 게 있으면 그대로 둔다.
        onError: () => setDraft((current) => current || body),
      },
    );
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* 세로로 뒤집은 상자라 맨 아래가 스크롤 시작점이다. 새 메시지가 오면 아래에 붙어 있고,
          위에 이전 대화가 추가돼도 보던 자리가 유지된다. */}
      <div ref={listRef} className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto px-5 py-4">
        {messages.length === 0 ? (
          <p className="m-auto text-center text-body-sm text-ink-muted">
            아직 대화가 없어요.
            <br />
            먼저 인사를 건네 보세요.
          </p>
        ) : (
          <div className="mb-auto">
            <div ref={topRef} className="h-px" />
            {isFetchNextPageError && (
              <Button variant="ghost" size="sm" className="w-full" onClick={() => fetchNextPage()}>
                이전 대화 다시 불러오기
              </Button>
            )}
            <ol role="log" aria-label="채팅 메시지" className="flex flex-col">
              {messages.map((message, i) => (
                <ChatMessageItem
                  key={message.id}
                  message={message}
                  isMe={message.user_id === myId}
                  showName={
                    messages[i - 1]?.user_id !== message.user_id ||
                    messages[i - 1]?.nickname !== message.nickname
                  }
                />
              ))}
            </ol>
          </div>
        )}
      </div>

      <form onSubmit={submit} className="flex flex-col gap-2 border-t border-line p-3">
        {send.isError && (
          <p role="alert" className="text-caption text-accent-text">
            {messageErrorMessage(send.error)}
          </p>
        )}
        <div className="flex gap-2">
          <label htmlFor={inputId} className="sr-only">
            메시지
          </label>
          <input
            id={inputId}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={MESSAGE_MAX_LENGTH}
            autoComplete="off"
            placeholder="메시지 입력"
            className="h-10 min-w-0 flex-1 rounded-md border border-line-strong bg-bg px-3 text-body-sm text-ink placeholder:text-ink-muted"
          />
          <Button
            type="submit"
            size="sm"
            className="h-10"
            disabled={!draft.trim() || send.isPending}
          >
            보내기
          </Button>
        </div>
      </form>
    </div>
  );
}
