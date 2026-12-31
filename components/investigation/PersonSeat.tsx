import { Portrait } from '@/components/common';
import { withAnd } from '@/utils/korean';

export interface PersonSeatProps {
  name: string;
  /** 거래 중이면 상대 이름 */
  tradingWith?: string;
}

/** 초상화와 이름. 거래 중이면 위에 말풍선이 뜬다. */
export function PersonSeat({ name, tradingWith }: PersonSeatProps) {
  return (
    <div className="flex w-20 flex-col items-center gap-1">
      <p className="flex h-6 items-center text-caption whitespace-nowrap">
        {tradingWith && (
          <span className="rounded-md bg-ink px-2 py-0.5 text-bg">
            {withAnd(tradingWith)} 거래 중
          </span>
        )}
      </p>
      <Portrait name={name} shape="avatar" className="size-10 bg-line! text-body" />
      <p className="max-w-full truncate text-caption text-ink">{name}</p>
    </div>
  );
}
