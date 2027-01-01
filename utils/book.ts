import {
  BOOK_GAP_LINES,
  BOOK_HEADING_LINES,
  BOOK_IMAGE_LINES,
  BOOK_LINE_WIDTH,
  BOOK_LINES_PER_PAGE,
} from '@/constants';
import type { BookBlock, BookRow } from '@/types';

/** 글의 폭(px)을 재는 함수. 브라우저에서는 canvas로 잰다. */
export type MeasureText = (text: string) => number;

/** 문단을 정해진 폭에 맞춰 줄로 나눈다. 낱말 단위로 끊고, 한 줄보다 긴 낱말만 글자 단위로 끊는다. */
export function wrapText(text: string, maxWidth: number, measure: MeasureText) {
  const lines: string[] = [];
  let current = '';

  for (const word of text.split(/\s+/).filter(Boolean)) {
    const joined = current ? `${current} ${word}` : word;
    if (measure(joined) <= maxWidth) {
      current = joined;
      continue;
    }
    if (current) lines.push(current);
    if (measure(word) <= maxWidth) {
      current = word;
      continue;
    }
    current = '';
    for (const char of word) {
      if (measure(current + char) <= maxWidth) {
        current += char;
      } else {
        lines.push(current);
        current = char;
      }
    }
  }

  if (current) lines.push(current);
  return lines;
}

/**
 * 글 덩어리를 쪽으로 나눈다. 쪽마다 줄 수가 정해져 있어 글이 길어지면 쪽이 늘어난다.
 * - 큰 제목은 늘 새 쪽에서 시작한다.
 * - 작은 제목은 쪽 끝에 혼자 남지 않게, 뒤에 두 줄이 더 들어갈 때만 그 쪽에 둔다.
 */
export function paginateBook(blocks: BookBlock[], measure: MeasureText) {
  const pages: BookRow[][] = [[]];
  let used = 0;

  const put = (row: BookRow, lines: number) => {
    pages[pages.length - 1].push(row);
    used += lines;
  };
  const turn = () => {
    pages.push([]);
    used = 0;
  };

  for (const block of blocks) {
    if (block.kind === 'heading') {
      if (used > 0) turn();
      put(block, BOOK_HEADING_LINES);
    } else if (block.kind === 'subheading') {
      if (used + 3 > BOOK_LINES_PER_PAGE) turn();
      put(block, 1);
    } else if (block.kind === 'image') {
      if (used + BOOK_IMAGE_LINES > BOOK_LINES_PER_PAGE) turn();
      put(block, BOOK_IMAGE_LINES);
    } else {
      const lines = wrapText(block.text, BOOK_LINE_WIDTH, measure);
      lines.forEach((text, i) => {
        if (used + 1 > BOOK_LINES_PER_PAGE) turn();
        put({ kind: 'line', text, last: i === lines.length - 1 }, 1);
      });
      if (used > 0 && used + BOOK_GAP_LINES <= BOOK_LINES_PER_PAGE) {
        put({ kind: 'gap' }, BOOK_GAP_LINES);
      }
    }
  }

  return pages;
}
