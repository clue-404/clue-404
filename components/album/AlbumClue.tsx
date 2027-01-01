import Image from 'next/image';
import type { AlbumCard } from '@/types';

export interface AlbumClueProps {
  clue: AlbumCard;
}

/** 사진첩의 앞면 카드. 누르지 않아도 글을 끝까지 읽을 수 있다. */
export function AlbumClue({ clue }: AlbumClueProps) {
  return (
    <li className="flex min-h-37 flex-col gap-2 rounded-md bg-paper p-3 text-on-paper">
      {clue.imagePath && (
        <span className="relative h-28 w-full shrink-0">
          {/* 이야기를 만든 사람이 올린 그림이라 크기와 주소를 미리 알 수 없다. */}
          <Image src={clue.imagePath} alt="" fill unoptimized className="object-contain" />
        </span>
      )}
      <span className="text-body-sm font-medium">
        {clue.title}
        {clue.isShared && <span className="ml-2 text-caption font-normal">공용 단서</span>}
      </span>
      <span className="text-caption [overflow-wrap:anywhere] whitespace-pre-line">{clue.body}</span>
    </li>
  );
}
