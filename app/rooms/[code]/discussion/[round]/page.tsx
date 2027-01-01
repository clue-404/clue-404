import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { getDashboard, getDiscussion } from '@/apis/discussion';
import { getRoom, getRoomPlayers } from '@/apis/rooms';
import { AlbumProvider } from '@/components/album/AlbumProvider';
import { DashboardTitle } from '@/components/discussion/DashboardTitle';
import { DashboardTray } from '@/components/discussion/DashboardTray';
import { DiscussionBar } from '@/components/discussion/DiscussionBar';
import { DiscussionMessage } from '@/components/discussion/DiscussionMessage';
import { DiscussionNotebook } from '@/components/discussion/DiscussionNotebook';
import { DiscussionProvider } from '@/components/discussion/DiscussionProvider';
import { EndTurnButton } from '@/components/discussion/EndTurnButton';
import { MoreDiscussionVote } from '@/components/discussion/MoreDiscussionVote';
import { MyDashboardButton } from '@/components/discussion/MyDashboardButton';
import { SkipSpeakerVote } from '@/components/discussion/SkipSpeakerVote';
import { SpeakerList } from '@/components/discussion/SpeakerList';
import { ViewedDashboard } from '@/components/discussion/ViewedDashboard';
import { SheetButton } from '@/components/briefing/SheetButton';
import { GameTheme } from '@/components/layout/GameTheme';
import { NextPhaseButton } from '@/components/layout/NextPhaseButton';
import { PhaseSync } from '@/components/layout/PhaseSync';
import { dashboardQueryKey } from '@/hooks/useDashboardQuery';
import { discussionQueryKey } from '@/hooks/useDiscussionQuery';
import { roomPlayersQueryKey } from '@/hooks/useRoomPlayersQuery';
import { getQueryClient } from '@/lib/react-query/getQueryClient';
import { createClient } from '@/lib/supabase/server';
import { getPhase, parseRound } from '@/utils/game';

export const metadata: Metadata = { title: '토론' };

export default async function DiscussionPage({
  params,
}: PageProps<'/rooms/[code]/discussion/[round]'>) {
  const { code: rawCode, round: rawRound } = await params;
  const code = rawCode.toUpperCase();
  const round = parseRound(rawRound);
  if (!round) notFound();
  const { phase } = getPhase(`discussion-${round}`);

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
      <PhaseSync code={code} phase={`discussion-${round}`} />
      <GameTheme>
        <DiscussionProvider code={code} roomId={room.id} myId={myId} round={round}>
          <AlbumProvider code={code} roomId={room.id} phase={`discussion-${round}`}>
            <DiscussionBar label={phase.label} />
            <div className="flex flex-1 md:gap-4 md:py-5 md:pr-4 xl:gap-6 xl:pr-6">
              <main className="flex flex-1 flex-col gap-4 px-6 py-5 md:min-w-0 md:py-0 md:pr-0">
                <SpeakerList />
                <SkipSpeakerVote />
                <MoreDiscussionVote />
                <div className="flex min-h-8 items-center gap-4">
                  <DashboardTitle />
                  <div className="ml-auto flex gap-2">
                    <EndTurnButton />
                    <MyDashboardButton />
                    {/* 조사와 토론 중에는 내 소개서를 다시 펼쳐 볼 수 있다. */}
                    <SheetButton code={code} />
                    {room.host_id === myId && (
                      <NextPhaseButton code={code} phase={`discussion-${round}`} variant="ghost" />
                    )}
                  </div>
                </div>
                <ViewedDashboard />
                <DiscussionMessage />
                <DashboardTray />
              </main>
              <DiscussionNotebook
                code={code}
                roomId={room.id}
                myId={myId}
                phase={`discussion-${round}`}
              />
            </div>
          </AlbumProvider>
        </DiscussionProvider>
      </GameTheme>
    </HydrationBoundary>
  );
}
