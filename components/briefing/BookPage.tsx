import Image from 'next/image';
import type { ReactNode } from 'react';
import {
  BOOK_HEIGHT,
  BOOK_IMAGE_SRC,
  BOOK_PAGE_HEIGHT,
  BOOK_PAGE_WIDTH,
  BOOK_PAGE_X,
  BOOK_PAGE_Y,
  BOOK_WIDTH,
} from '@/constants';
import type { BookRow } from '@/types';
import { cn } from '@/utils/cn';

export interface BookPageProps {
  side: 'left' | 'right';
  rows?: BookRow[];
  pageNumber?: number;
  /** 글이 끝난 뒤 남는 빈 쪽 */
  end?: boolean;
  /** 줄로 나누지 않고 그대로 넣는 내용 (첫 장) */
  children?: ReactNode;
}

/** 책의 종이 한 쪽. 책 그림에서 제 자리를 잘라 바탕으로 쓴다. */
export function BookPage({ side, rows = [], pageNumber, end = false, children }: BookPageProps) {
  const left = side === 'left';

  return (
    <div
      className="relative box-border overflow-hidden bg-no-repeat text-[15px] text-book-ink"
      style={{
        width: BOOK_PAGE_WIDTH,
        height: BOOK_PAGE_HEIGHT,
        padding: left ? '34px 40px 50px 28px' : '34px 28px 50px 40px',
        backgroundImage: `url(${BOOK_IMAGE_SRC})`,
        backgroundSize: `${BOOK_WIDTH}px ${BOOK_HEIGHT}px`,
        backgroundPosition: `-${BOOK_PAGE_X + (left ? 0 : BOOK_PAGE_WIDTH)}px -${BOOK_PAGE_Y}px`,
      }}
    >
      {children}
      {rows.map((row, i) => (
        <Row key={`${i}-${row.kind}`} row={row} />
      ))}
      {end && (
        <p className="mt-[230px] text-center text-[13px] leading-[22px] tracking-[0.3em] text-book-subtitle">
          끝
        </p>
      )}
      {pageNumber && (
        <span
          className={cn(
            'absolute bottom-4 text-[12px] leading-[18px] text-book-subtitle',
            left ? 'left-[30px]' : 'right-[30px]',
          )}
        >
          {pageNumber}
        </span>
      )}
    </div>
  );
}

/** 높이가 정해진 한 줄. 줄 높이는 constants/book.ts의 줄 수 계산과 맞춘다. */
function Row({ row }: { row: BookRow }) {
  switch (row.kind) {
    case 'heading':
      return (
        <h3 className="box-border h-14 truncate pt-2 text-[22px] leading-9 font-bold tracking-[0.06em] text-book-title">
          {row.text}
        </h3>
      );
    case 'subheading':
      return (
        <h4 className="h-7 truncate text-[14px] leading-7 font-bold tracking-[0.04em] text-book-subtitle">
          {row.text}
        </h4>
      );
    case 'line':
      return (
        <p
          className={cn(
            'h-7 leading-7 whitespace-nowrap',
            !row.last && 'text-justify [text-align-last:justify]',
          )}
        >
          {row.text}
        </p>
      );
    case 'gap':
      return <div className="h-3.5" />;
    case 'image':
      return (
        <div className="relative h-[140px]">
          <Image src={row.src} alt={row.alt} fill sizes="385px" className="object-contain py-3" />
        </div>
      );
  }
}
