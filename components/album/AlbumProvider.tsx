'use client';

import { useState, type ReactNode } from 'react';
import { PlayerAlbum, type PlayerAlbumProps } from '@/components/album/PlayerAlbum';
import { AlbumContext } from '@/hooks/useAlbum';

export interface AlbumProviderProps extends Omit<PlayerAlbumProps, 'userId' | 'onClose'> {
  children: ReactNode;
}

/** 안쪽 어디서나 사람을 눌러 사진첩을 열 수 있게 한다. */
export function AlbumProvider({ children, ...room }: AlbumProviderProps) {
  const [userId, setUserId] = useState<string | null>(null);
  return (
    <AlbumContext value={setUserId}>
      {children}
      {userId && <PlayerAlbum {...room} userId={userId} onClose={() => setUserId(null)} />}
    </AlbumContext>
  );
}
