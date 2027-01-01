/** 인물 소개서 책에 넣는 글 한 덩어리 */
export type BookBlock =
  /** 큰 제목. 늘 새 쪽에서 시작한다. */
  | { kind: 'heading'; text: string }
  | { kind: 'subheading'; text: string }
  | { kind: 'paragraph'; text: string }
  | { kind: 'image'; src: string; alt: string };

/** 쪽에 찍히는 한 줄. 높이가 정해져 있어 한 쪽에 몇 줄이 들어가는지 셀 수 있다. */
export type BookRow =
  | { kind: 'heading'; text: string }
  | { kind: 'subheading'; text: string }
  /** 문단의 한 줄. 문단의 마지막 줄은 양쪽 맞춤을 하지 않는다. */
  | { kind: 'line'; text: string; last: boolean }
  /** 문단 사이 반 줄 여백 */
  | { kind: 'gap' }
  | { kind: 'image'; src: string; alt: string };
