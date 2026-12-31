import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { notFound, redirect } from 'next/navigation';
import { getInvestigation } from '@/apis/investigation';
import { getRoom, getRoomPlayers } from '@/apis/rooms';
import { GameTheme } from '@/components/layout/GameTheme';
import { InvestigationPanel } from '@/components/investigation/InvestigationPanel';
import { investigationQueryKey } from '@/hooks/useInvestigationQuery';
import { roomPlayersQueryKey } from '@/hooks/useRoomPlayersQuery';
import { getQueryClient } from '@/lib/react-query/getQueryClient';
import { createClient } from '@/lib/supabase/server';
import { parseRound } from '@/utils/game';

export default async function InvestigationPage({
  params,
}: PageProps<'/rooms/[code]/investigation/[round]'>) {
  const { code: rawCode, round: rawRound } = await params;
  const code = rawCode.toUpperCase();
  const round = parseRound(rawRound);
  if (!round) notFound();

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const myId = auth?.claims.sub;
  const room = myId ? await getRoom(supabase, code) : null;
  // 참가하지 않은 사람은 대기실에서 닉네임을 정하고 들어온다.
  if (!myId || !room) redirect(`/rooms/${code}`);

  const queryClient = getQueryClient();
  await Promise.all([
    queryClient.prefetchQuery({
      queryKey: investigationQueryKey(code),
      queryFn: () => getInvestigation(supabase, code),
    }),
    queryClient.prefetchQuery({
      queryKey: roomPlayersQueryKey(code),
      queryFn: () => getRoomPlayers(supabase, room.id),
    }),
  ]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <GameTheme>
        <InvestigationPanel code={code} roomId={room.id} myId={myId} round={round} />
      </GameTheme>
    </HydrationBoundary>
  );
}
