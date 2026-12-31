import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { getDashboard, getDiscussion } from '@/apis/discussion';
import { getRoom, getRoomPlayers } from '@/apis/rooms';
import { GameTheme } from '@/components/layout/GameTheme';
import { DiscussionPanel } from '@/components/discussion/DiscussionPanel';
import { dashboardQueryKey } from '@/hooks/useDashboardQuery';
import { discussionQueryKey } from '@/hooks/useDiscussionQuery';
import { roomPlayersQueryKey } from '@/hooks/useRoomPlayersQuery';
import { getQueryClient } from '@/lib/react-query/getQueryClient';
import { createClient } from '@/lib/supabase/server';
import { parseRound } from '@/utils/game';

export const metadata: Metadata = { title: '토론' };

export default async function DiscussionPage({
  params,
}: PageProps<'/rooms/[code]/discussion/[round]'>) {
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
      queryKey: discussionQueryKey(code),
      queryFn: () => getDiscussion(supabase, code),
    }),
    queryClient.prefetchQuery({
      queryKey: dashboardQueryKey(code, myId),
      queryFn: () => getDashboard(supabase, code, myId),
    }),
    queryClient.prefetchQuery({
      queryKey: roomPlayersQueryKey(code),
      queryFn: () => getRoomPlayers(supabase, room.id),
    }),
  ]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <GameTheme>
        <DiscussionPanel code={code} roomId={room.id} myId={myId} round={round} />
      </GameTheme>
    </HydrationBoundary>
  );
}
