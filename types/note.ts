/** 수첩에 적는 단계 */
export type NotePhase = 'investigation-1' | 'discussion-1' | 'investigation-2' | 'discussion-2';

/** 인물 수첩의 한 줄. 적은 본인만 본다. */
export interface PlayerNote {
  id: string;
  /** 누구에 대한 메모인지. null이면 사건 메모 */
  aboutUserId: string | null;
  /** 적은 단계 */
  phase: NotePhase;
  body: string;
  isSuspicious: boolean;
}
