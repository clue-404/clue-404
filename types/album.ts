import type { Clue } from './investigation';
import type { NotePhase } from './note';

/** 사진첩의 카드. 공용 단서는 누구나 한 장씩 가질 수 있어서 따로 표시한다. */
export type AlbumCard = Clue & { isShared: boolean };

/** 다른 참가자에 대해 내가 볼 수 있는 것 */
export interface PlayerAlbum {
  /** 모두에게 공개한 카드. requestable이면 조사 중에 거래로 달라고 할 수 있다. */
  publicClues: (AlbumCard & { requestable: boolean })[];
  /** 나에게 보여준 적이 있는 카드. 지금은 다른 사람의 것일 수 있다. */
  shownClues: AlbumCard[];
  publicNotes: string[];
  /** 내가 내용을 모르는 카드의 수. 남의 거래가 드러나지 않게 phase가 시작할 때로 센다. */
  hidden: { phase: NotePhase | null; count: number };
}
