import { useQuery } from '@tanstack/react-query';
import { getPlayerAlbum } from '@/apis/album';

/** 한 참가자의 사진첩. 열어 둔 동안 새로 공개한 것이 보이게 계속 다시 읽는다. */
export function useAlbumQuery(code: string, userId: string | null) {
  return useQuery({
    queryKey: ['rooms', code, 'albums', userId],
    queryFn: () => getPlayerAlbum(code, userId!),
    enabled: userId !== null,
    // TODO: 방 실시간 채널(#15)이 합쳐지면 알림을 받을 때만 다시 읽는다.
    refetchInterval: 2000,
    staleTime: 0,
  });
}
