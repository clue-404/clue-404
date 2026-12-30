'use client';

import { Gowun_Batang } from 'next/font/google';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { BookPage } from '@/components/briefing/BookPage';
import { BookTitlePage } from '@/components/briefing/BookTitlePage';
import {
  BOOK_FONT_SIZE,
  BOOK_HEIGHT,
  BOOK_IMAGE_SRC,
  BOOK_PAGE_HEIGHT,
  BOOK_PAGE_WIDTH,
  BOOK_PAGE_X,
  BOOK_PAGE_Y,
  BOOK_WIDTH,
} from '@/constants';
import type { BookBlock, ScenarioCharacter } from '@/types';
import { paginateBook } from '@/utils/book';
import { cn } from '@/utils/cn';

const bookFont = Gowun_Batang({ weight: ['400', '700'], subsets: ['latin'] });
const MEASURE_FONT = `400 ${BOOK_FONT_SIZE}px ${bookFont.style.fontFamily}`;

const ARROW_SIZE = 64;
const ARROW_GAP = 32;
/** 책과 양옆 버튼을 합친 크기. 화면에 맞춰 이 크기를 통째로 줄이거나 키운다. */
const STAGE_WIDTH = BOOK_WIDTH + (ARROW_SIZE + ARROW_GAP) * 2;
const MAX_SCALE = 1.1;

export interface CharacterBookProps {
  character: ScenarioCharacter;
  blocks: BookBlock[];
  /** 처음 펼쳐 둘 장. 0이 첫 장이다. */
  initialSpread?: number;
  /** 장을 넘길 때마다 넘어간 장을 알려준다. */
  onSpreadChange?: (spread: number) => void;
  className?: string;
}

/**
 * 펼친 책 모양의 인물 소개서. 첫 장에는 인물 신상이, 그 뒤에는 글이 쪽으로 나뉘어 들어간다.
 * 양옆 버튼이나 키보드 좌우 화살표로 넘긴다. 부모가 준 자리 안에 스크롤 없이 들어가게 크기를 맞춘다.
 */
export function CharacterBook({
  character,
  blocks,
  initialSpread = 0,
  onSpreadChange,
  className,
}: CharacterBookProps) {
  const pages = useBookPages(blocks);
  const [frameRef, scale] = useFitScale();
  const [spread, setSpread] = useState(initialSpread);
  const [flipTo, setFlipTo] = useState<number | null>(null);

  // 첫 장까지 합친 쪽 수와, 두 쪽씩 묶은 펼침 수
  const total = (pages?.length ?? 0) + 1;
  const spreads = Math.ceil(total / 2);
  const current = Math.min(spread, spreads - 1);
  const target = flipTo !== null && flipTo !== current && flipTo < spreads ? flipTo : null;
  const forward = target !== null && target > current;
  const backward = target !== null && target < current;

  const go = (next: number) => {
    if (target !== null || next === current || next < 0 || next >= spreads) return;
    setFlipTo(next);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select')) return;
      if (e.key === 'ArrowLeft') go(current - 1);
      if (e.key === 'ArrowRight') go(current + 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const page = (index: number, side: 'left' | 'right') => (
    <BookPage
      side={side}
      rows={pages?.[index - 1]}
      pageNumber={index > 0 && index < total ? index + 1 : undefined}
      end={pages !== null && index >= total}
    >
      {index === 0 && <BookTitlePage character={character} />}
    </BookPage>
  );

  return (
    <div ref={frameRef} className={cn('flex min-h-0 items-center justify-center', className)}>
      {scale !== null && (
        <div style={{ width: STAGE_WIDTH * scale, height: BOOK_HEIGHT * scale }}>
          <div
            className="flex origin-top-left items-center"
            style={{ width: STAGE_WIDTH, gap: ARROW_GAP, transform: `scale(${scale})` }}
          >
            <ArrowButton label="이전 쪽" disabled={current === 0} onClick={() => go(current - 1)}>
              &lt;
            </ArrowButton>

            <div
              className={cn(
                bookFont.className,
                'relative shrink-0 rounded-2xl bg-cover shadow-[0_30px_70px_rgba(0,0,0,0.7),0_4px_14px_rgba(0,0,0,0.5)]',
              )}
              style={{
                width: BOOK_WIDTH,
                height: BOOK_HEIGHT,
                backgroundImage: `url(${BOOK_IMAGE_SRC})`,
                backgroundSize: '100% 100%',
              }}
            >
              <div
                className="absolute flex [perspective:2200px]"
                style={{ left: BOOK_PAGE_X, top: BOOK_PAGE_Y, height: BOOK_PAGE_HEIGHT }}
              >
                {/* 넘기는 동안 아래에는 넘긴 뒤에 보일 쪽을 미리 깔아 둔다. */}
                {page(backward ? 2 * target : 2 * current, 'left')}
                {page(forward ? 2 * target + 1 : 2 * current + 1, 'right')}

                {target !== null && (
                  <Leaf
                    key={target}
                    forward={forward}
                    front={page(
                      forward ? 2 * current + 1 : 2 * current,
                      forward ? 'right' : 'left',
                    )}
                    back={page(forward ? 2 * target : 2 * target + 1, forward ? 'left' : 'right')}
                    onDone={() => {
                      setSpread(target);
                      setFlipTo(null);
                      onSpreadChange?.(target);
                    }}
                  />
                )}
              </div>
            </div>

            <ArrowButton
              label="다음 쪽"
              disabled={current >= spreads - 1}
              onClick={() => go(current + 1)}
            >
              &gt;
            </ArrowButton>
          </div>
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {spreads}장 가운데 {(target ?? current) + 1}번째 장
      </p>
    </div>
  );
}

function ArrowButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex shrink-0 items-center justify-center rounded-full bg-accent font-mono text-[28px] font-medium text-on-accent shadow-[0_8px_20px_rgba(0,0,0,0.55)] transition-colors duration-150 hover:brightness-110 disabled:bg-surface-raised disabled:text-ink-muted disabled:hover:brightness-100"
      style={{ width: ARROW_SIZE, height: ARROW_SIZE }}
    >
      {children}
    </button>
  );
}

/** 넘어가는 종이 한 장. 책등을 축으로 돌고, 앞면과 뒷면에 서로 다른 쪽이 찍혀 있다. */
function Leaf({
  forward,
  front,
  back,
  onDone,
}: {
  forward: boolean;
  front: ReactNode;
  back: ReactNode;
  onDone: () => void;
}) {
  return (
    <div
      aria-hidden
      className={cn(
        'absolute top-0 z-10 [transform-style:preserve-3d]',
        forward
          ? 'origin-left animate-[book-flip-forward_0.5s_cubic-bezier(0.4,0,0.2,1)_forwards]'
          : 'origin-right animate-[book-flip-backward_0.5s_cubic-bezier(0.4,0,0.2,1)_forwards]',
      )}
      style={{
        left: forward ? BOOK_PAGE_WIDTH : 0,
        width: BOOK_PAGE_WIDTH,
        height: BOOK_PAGE_HEIGHT,
      }}
      onAnimationEnd={(e) => e.target === e.currentTarget && onDone()}
    >
      <div className="absolute inset-0 [backface-visibility:hidden]">
        {front}
        <LeafShade className={forward ? 'bg-linear-to-l' : 'bg-linear-to-r'} />
      </div>
      <div className="absolute inset-0 [transform:rotateY(180deg)] [backface-visibility:hidden]">
        {back}
        <LeafShade className={forward ? 'bg-linear-to-r' : 'bg-linear-to-l'} />
      </div>
    </div>
  );
}

/** 종이가 세워질 때 드리우는 그늘 */
function LeafShade({ className }: { className: string }) {
  return (
    <div
      className={cn(
        'pointer-events-none absolute inset-0 animate-[book-leaf-shade_0.5s_linear] from-black/60 to-black/5 opacity-0',
        className,
      )}
    />
  );
}

/** 글을 쪽으로 나눈다. 책 글꼴이 준비된 뒤에 폭을 재야 해서 그 전에는 null이다. */
function useBookPages(blocks: BookBlock[]) {
  const text = useMemo(
    () => blocks.map((block) => ('text' in block ? block.text : '')).join(' '),
    [blocks],
  );
  const [measurableText, setMeasurableText] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    const done = () => {
      if (alive) setMeasurableText(text);
    };
    // 한글 글꼴은 쓰는 글자가 든 조각만 내려받는다. 이 글에 필요한 조각을 받은 뒤에 잰다.
    document.fonts.load(MEASURE_FONT, text).then(done, done);
    return () => {
      alive = false;
    };
  }, [text]);

  return useMemo(() => {
    if (measurableText !== text) return null;
    const context = document.createElement('canvas').getContext('2d');
    if (context) context.font = MEASURE_FONT;
    return paginateBook(blocks, (value) =>
      context ? context.measureText(value).width : value.length * BOOK_FONT_SIZE,
    );
  }, [blocks, measurableText, text]);
}

/** 감싼 자리의 크기에 맞춰 책을 줄이거나 키울 배율. 자리를 재기 전에는 null이다. */
function useFitScale() {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);

  useEffect(() => {
    const frame = ref.current;
    if (!frame) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setScale(Math.min(MAX_SCALE, width / STAGE_WIDTH, height / BOOK_HEIGHT));
    });
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  return [ref, scale] as const;
}
