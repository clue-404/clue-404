import { Portrait, Stamp } from '@/components/common';
import { cn } from '@/utils/cn';

export interface ParticipantSeatProps {
  nickname: string;
  characterName?: string;
  characterPortrait?: string;
  ready: boolean;
  isHost: boolean;
  isMe: boolean;
}

/** 원탁에 앉은 참가자 한 명. 고른 인물의 초상화와 닉네임, 준비 도장을 보여준다. */
export function ParticipantSeat({
  nickname,
  characterName,
  characterPortrait,
  ready,
  isHost,
  isMe,
}: ParticipantSeatProps) {
  return (
    <div className="relative flex w-20 flex-col items-center gap-1 text-center">
      {characterName ? (
        <Portrait
          name={characterName}
          src={characterPortrait}
          shape="avatar"
          className={cn('size-12 text-body', isMe && 'ring-2 ring-accent')}
        />
      ) : (
        <span
          aria-hidden
          className={cn(
            'size-12 rounded-full border border-dashed border-line-strong bg-bg',
            isMe && 'ring-2 ring-accent',
          )}
        />
      )}
      <span className="w-full truncate text-caption text-ink">{nickname}</span>
      <span className="h-4 text-caption text-ink-muted">
        {[isHost && '방장', isMe && '나'].filter(Boolean).join(' · ')}
      </span>
      {ready && (
        <Stamp tone="success" className="absolute top-6 px-1 text-[10px]">
          Ready
        </Stamp>
      )}
      <span className="sr-only">
        {characterName ?? '인물 고르는 중'}, {ready ? '준비 완료' : '대기 중'}
      </span>
    </div>
  );
}

export function EmptySeat() {
  return (
    <div className="flex w-20 flex-col items-center gap-1 text-center">
      <span aria-hidden className="size-12 rounded-full border border-line bg-bg" />
      <span className="text-caption text-ink-muted">빈 자리</span>
      <span className="h-4" />
    </div>
  );
}
