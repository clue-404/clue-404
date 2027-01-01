import type { RoomPlayer } from '@/apis/rooms';
import { Badge } from '@/components/common';

export interface VoteStatusProps {
  players: RoomPlayer[];
  myId: string;
}

/** 누가 표를 냈는지. 누구를 골랐는지는 보여주지 않는다. */
export function VoteStatus({ players, myId }: VoteStatusProps) {
  const voted = players.filter((p) => p.voted_at !== null).length;

  return (
    <section className="flex flex-col gap-3" aria-live="polite">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-heading">제출 현황</h3>
        <span className="font-mono text-body-sm text-ink-muted">
          {voted}/{players.length}명 제출
        </span>
      </div>
      <ul className="flex flex-col divide-y divide-line rounded-lg border border-line bg-surface">
        {players.map((p) => (
          <li
            key={p.user_id}
            className="flex items-center justify-between gap-3 px-4 py-3 text-body-sm"
          >
            <span>
              {p.nickname}
              {p.user_id === myId && <span className="text-ink-muted"> (나)</span>}
            </span>
            {p.voted_at !== null ? (
              <Badge tone="success" dot>
                제출
              </Badge>
            ) : (
              <Badge>고르는 중</Badge>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
