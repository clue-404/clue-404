import { Badge } from '@/components/common';

export interface ParticipantRowProps {
  nickname: string;
  characterName?: string;
  ready: boolean;
  isHost: boolean;
  isMe: boolean;
}

export function ParticipantRow({
  nickname,
  characterName,
  ready,
  isHost,
  isMe,
}: ParticipantRowProps) {
  return (
    <li className="flex items-center gap-3 py-3">
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex items-center gap-2 text-body-sm font-medium text-ink">
          <span className="truncate">{nickname}</span>
          {isMe && <span className="text-caption text-ink-muted">나</span>}
          {isHost && <span className="text-caption text-ink-muted">방장</span>}
        </span>
        <span className="truncate text-caption text-ink-muted">
          {characterName ?? '인물 고르는 중'}
        </span>
      </span>
      {ready ? (
        <Badge tone="success" dot>
          준비 완료
        </Badge>
      ) : (
        <Badge>대기 중</Badge>
      )}
    </li>
  );
}

export function EmptySeat() {
  return (
    <li className="flex items-center py-3">
      <span className="text-body-sm text-ink-muted">빈 자리</span>
    </li>
  );
}
