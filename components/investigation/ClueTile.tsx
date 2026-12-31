import Image from 'next/image';
import type { Clue } from '@/types';
import { cn } from '@/utils/cn';

export interface ClueTileProps {
  clue: Pick<Clue, 'title'> & Partial<Pick<Clue, 'imagePath'>>;
  /** 제목 아래의 짧은 설명 */
  note?: string;
  selected?: boolean;
  onClick?: () => void;
}

/** 앞면이 보이는 단서 카드 */
export function ClueTile({ clue, note, selected, onClick }: ClueTileProps) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        'flex aspect-[3/4] w-28 shrink-0 flex-col justify-end gap-1 overflow-hidden rounded-md p-3 text-left',
        selected ? 'bg-accent-soft' : 'bg-surface-raised',
        onClick && 'transition-[filter] duration-150 hover:brightness-125',
      )}
    >
      {clue.imagePath && (
        <span className="relative min-h-0 w-full flex-1">
          {/* 이야기를 만든 사람이 올린 그림이라 크기와 주소를 미리 알 수 없다. */}
          <Image src={clue.imagePath} alt="" fill unoptimized className="object-contain" />
        </span>
      )}
      <span className="text-body-sm font-medium text-ink">{clue.title}</span>
      {note && <span className="text-caption text-ink-muted">{note}</span>}
    </Tag>
  );
}
