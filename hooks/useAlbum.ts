import { createContext, useContext } from 'react';

/** 그 사람의 사진첩을 연다. AlbumProvider 안에서만 쓴다. */
export const AlbumContext = createContext<((userId: string) => void) | null>(null);

export function useOpenAlbum() {
  const open = useContext(AlbumContext);
  if (!open) throw new Error('useOpenAlbum은 AlbumProvider 안에서만 쓴다');
  return open;
}
