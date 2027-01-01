import { Portrait } from '@/components/common';
import { cn } from '@/utils/cn';

export interface SpeakerButtonProps {
  name: string;
  isMe: boolean;
  /** '발언 중', '다음'처럼 이름 아래에 보여줄 말 */
  status?: string;
  speaking: boolean;
  /** 이 사람의 대시보드를 보고 있는지 */
  selected: boolean;
  disabled: boolean;
  onSelect: () => void;
}

/** 발언 순서에 있는 한 사람. 누르면 그 사람의 대시보드를 본다. */
export function SpeakerButton({
  name,
  isMe,
  status,
  speaking,
  selected,
  disabled,
  onSelect,
}: SpeakerButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        'flex h-full w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-[filter] duration-150',
        'enabled:hover:brightness-125',
        selected ? 'bg-accent-soft' : 'bg-surface',
      )}
    >
      <Portrait name={name} shape="avatar" className="bg-portrait! text-on-paper!" />
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-body-sm font-medium text-ink">
          {name}
          {isMe && <span className="ml-1.5 text-caption text-ink-muted">나</span>}
        </span>
        {status && (
          <span className={cn('text-caption', speaking ? 'text-accent-text' : 'text-ink-muted')}>
            {status}
          </span>
        )}
      </span>
    </button>
  );
}
