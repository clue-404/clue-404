import { Portrait } from '@/components/common';
import { cn } from '@/utils/cn';
import { withAnd } from '@/utils/korean';

export interface PersonSeatProps {
  name: string;
  isMe: boolean;
  /** 거래 중이면 상대 이름 */
  tradingWith?: string;
}

/** 초상화와 이름. 거래 중이면 위에 말풍선이 뜬다. */
export function PersonSeat({ name, isMe, tradingWith }: PersonSeatProps) {
  return (
    <div className="flex w-16 flex-col items-center gap-1 @4xl:w-22">
      <p className="flex h-6 items-end text-caption whitespace-nowrap @4xl:h-8">
        {tradingWith && (
          <span className="relative rounded-md bg-bg px-2 py-1 text-ink after:absolute after:top-full after:left-1/2 after:-mt-1 after:size-2 after:-translate-x-1/2 after:rotate-45 after:bg-bg">
            {withAnd(tradingWith)} 거래 중
          </span>
        )}
      </p>
      <Portrait
        name={name}
        shape="avatar"
        className="size-10! bg-portrait! text-body! text-on-paper! @4xl:size-14! @4xl:text-heading!"
      />
      <p
        className={cn(
          'max-w-full truncate rounded-md px-3 py-0.5 text-caption text-ink',
          isMe ? 'bg-accent-soft' : 'bg-bg/80',
        )}
      >
        {name}
      </p>
    </div>
  );
}
