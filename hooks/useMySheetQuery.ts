import { useQuery } from '@tanstack/react-query';
import { getMyCharacterSheet } from '@/apis/characters';
import { createClient } from '@/lib/supabase/client';

export const mySheetQueryKey = (code: string) => ['rooms', code, 'my-sheet'] as const;

/** 내 인물과 소개서. 책을 펼칠 때 처음 받아 온다. */
export function useMySheetQuery(code: string, enabled: boolean) {
  return useQuery({
    queryKey: mySheetQueryKey(code),
    queryFn: () => getMyCharacterSheet(createClient(), code),
    enabled,
  });
}
