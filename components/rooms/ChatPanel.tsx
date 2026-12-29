import { Button } from '@/components/common';

/** 채팅 메시지 목록과 입력창. TODO: 채팅 작업 때 메시지 목록과 전송을 붙인다. */
export function ChatPanel() {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-1 items-center justify-center overflow-y-auto px-5 py-10">
        <p className="text-center text-body-sm text-ink-muted">
          아직 대화가 없어요.
          <br />
          채팅은 준비 중이에요.
        </p>
      </div>
      <form className="flex gap-2 border-t border-line p-3">
        <label htmlFor="chat-input" className="sr-only">
          메시지
        </label>
        <input
          id="chat-input"
          disabled
          placeholder="메시지 입력"
          className="h-10 min-w-0 flex-1 rounded-md border border-line-strong bg-bg px-3 text-body-sm text-ink placeholder:text-ink-muted disabled:opacity-60"
        />
        <Button type="submit" size="sm" className="h-10" disabled>
          보내기
        </Button>
      </form>
    </div>
  );
}
