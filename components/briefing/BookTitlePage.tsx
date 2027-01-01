import Image from 'next/image';
import type { ScenarioCharacter } from '@/types';
import { cn } from '@/utils/cn';

const CORNERS = [
  'top-[5px] left-[5px]',
  'top-[5px] right-[5px] -scale-x-100',
  'bottom-[5px] left-[5px] -scale-y-100',
  'right-[5px] bottom-[5px] -scale-100',
];

/** 책 첫 장. 초상과 이름, 역할, 한 줄 소개. 칸 크기가 정해져 있어 넘치는 글은 잘린다. */
export function BookTitlePage({ character }: { character: ScenarioCharacter }) {
  return (
    <div className="flex h-[532px] flex-col items-center overflow-hidden text-center">
      <p className="mt-1 text-[15px] leading-[22px] font-bold tracking-[0.4em] text-book-title">
        인물 소개서
      </p>
      <div className="relative mt-4 h-[276px] w-[230px] shrink-0 bg-book-mat p-3 shadow-[0_3px_8px_rgba(13,10,9,0.45)]">
        <div className="relative flex size-full items-center justify-center overflow-hidden bg-book-photo">
          {character.portrait ? (
            <Image
              src={character.portrait}
              alt=""
              fill
              sizes="206px"
              className="object-contain object-bottom"
            />
          ) : (
            <span aria-hidden className="text-[72px] leading-none font-bold text-book-subtitle">
              {character.name.slice(0, 1)}
            </span>
          )}
        </div>
        {CORNERS.map((position) => (
          <span
            key={position}
            aria-hidden
            className={cn(
              'absolute size-[22px] bg-book-ink [clip-path:polygon(0_0,100%_0,0_100%)]',
              position,
            )}
          />
        ))}
      </div>
      <h2 className="mt-[18px] max-w-full truncate text-[40px] leading-[50px] font-bold tracking-[0.12em]">
        {character.name}
      </h2>
      <p className="mt-1 max-w-full truncate text-[17px] leading-[26px] text-book-subtitle">
        {character.role}
      </p>
      <p className="mt-4 h-24 max-w-[372px] overflow-hidden text-[17px] leading-8">
        {character.intro}
      </p>
    </div>
  );
}
