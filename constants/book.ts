/** 인물 소개서 책 그림. 펼친 책 한 장에서 겉과 양쪽 종이를 잘라 쓴다. */
export const BOOK_IMAGE_SRC = '/images/briefing-book.webp';

/** 책 그림을 그리는 크기(px). 아래 값은 모두 이 크기를 기준으로 한다. */
export const BOOK_WIDTH = 1024;
export const BOOK_HEIGHT = 650;

/** 왼쪽 종이가 시작하는 자리와 종이 한 쪽의 크기 */
export const BOOK_PAGE_X = 50;
export const BOOK_PAGE_Y = 13;
export const BOOK_PAGE_WIDTH = 461;
export const BOOK_PAGE_HEIGHT = 627;

/** 본문 글자 크기와 한 줄 높이 */
export const BOOK_FONT_SIZE = 15;
export const BOOK_LINE_HEIGHT = 28;

/** 한 쪽에 들어가는 줄 수와 한 줄의 폭 */
export const BOOK_LINES_PER_PAGE = 19;
export const BOOK_LINE_WIDTH = 385;

/** 줄 수로 센 높이. 큰 제목은 두 줄, 그림은 다섯 줄, 문단 사이 여백은 반 줄을 차지한다. */
export const BOOK_HEADING_LINES = 2;
export const BOOK_IMAGE_LINES = 5;
export const BOOK_GAP_LINES = 0.5;

/** 소개서를 보여줄 수 없을 때의 안내 문구 */
export const SHEET_UNAVAILABLE_MESSAGES = {
  not_in_room: '참가한 방에서만 인물 소개서를 볼 수 있어요.',
  no_character: '아직 인물을 고르지 않았어요. 대기실에서 인물을 골라요.',
  no_sheet: '이 인물의 소개서가 아직 준비되지 않았어요.',
} as const;
