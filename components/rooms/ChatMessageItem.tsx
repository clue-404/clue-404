import type { RoomMessage } from '@/types';
import { cn } from '@/utils/cn';
import { formatTime } from '@/utils/time';

export interface ChatMessageItemProps {
  message: RoomMessage;
  isMe: boolean;
  /** 같은 사람이 이어서 보낸 메시지면 이름을 숨긴다. */
  showName: boolean;
}

/** 채팅 메시지 한 줄. 내 메시지는 오른쪽에 보인다. */
export function ChatMessageItem({ message, isMe, showName }: ChatMessageItemProps) {
  return (
    <li className={cn('flex flex-col gap-1', isMe && 'items-end', showName ? 'mt-4' : 'mt-1')}>
      <span className={cn('text-caption text-ink-muted', !showName && 'sr-only')}>
        {message.nickname}
        {isMe && ' (나)'}
      </span>
      <div className={cn('flex max-w-full items-end gap-2', isMe && 'flex-row-reverse')}>
        <p
          className={cn(
            'min-w-0 rounded-lg px-3 py-2 text-body-sm wrap-anywhere text-ink',
            isMe ? 'bg-accent-soft' : 'bg-surface-raised',
          )}
        >
          {message.body}
        </p>
        <time
          dateTime={message.created_at}
          className="shrink-0 font-mono text-label text-ink-muted"
        >
          {formatTime(message.created_at)}
        </time>
      </div>
    </li>
  );
}
