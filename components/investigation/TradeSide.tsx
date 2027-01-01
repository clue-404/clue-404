import type { ReactNode } from 'react';
import { Button } from '@/components/common';

export interface TradeSideProps {
  title: string;
  tokens: number;
  maxTokens: number;
  onTokensChange: (tokens: number) => void;
  /** 고를 수 있는 카드 */
  children: ReactNode;
}

/** 거래 창의 한쪽. 카드와 토큰 수를 고른다. */
export function TradeSide({ title, tokens, maxTokens, onTokensChange, children }: TradeSideProps) {
  return (
    <section className="flex min-w-0 flex-col gap-4 rounded-md bg-bg p-4">
      <h3 className="text-body font-medium">{title}</h3>
      <div className="flex min-h-40 gap-2 overflow-x-auto">{children}</div>
      <div className="flex items-center gap-3">
        <span className="text-body-sm text-ink-muted">토큰</span>
        <Button
          size="sm"
          variant="soft"
          aria-label={`${title}: 토큰 줄이기`}
          disabled={tokens <= 0}
          onClick={() => onTokensChange(tokens - 1)}
        >
          -
        </Button>
        <span className="w-6 text-center font-mono text-heading">{tokens}</span>
        <Button
          size="sm"
          variant="soft"
          aria-label={`${title}: 토큰 늘리기`}
          disabled={tokens >= maxTokens}
          onClick={() => onTokensChange(tokens + 1)}
        >
          +
        </Button>
      </div>
    </section>
  );
}
