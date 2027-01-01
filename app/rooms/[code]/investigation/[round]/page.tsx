import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { notFound, redirect } from 'next/navigation';
import { getInvestigation } from '@/apis/investigation';
import { getRoom, getRoomPlayers } from '@/apis/rooms';
import { GameTheme } from '@/components/layout/GameTheme';
import { Notebook } from '@/components/notebook/Notebook';
import { AlbumProvider } from '@/components/album/AlbumProvider';
import { ButtonLink } from '@/components/common';
import { CurrentPlace } from '@/components/investigation/CurrentPlace';
import { InvestigationBar } from '@/components/investigation/InvestigationBar';
import { InvestigationMessage } from '@/components/investigation/InvestigationMessage';
import { InvestigationProvider } from '@/components/investigation/InvestigationProvider';
import { MyClues } from '@/components/investigation/MyClues';
import { PeopleHere } from '@/components/investigation/PeopleHere';
import { ShownClues } from '@/components/investigation/ShownClues';
import { TradeNotice } from '@/components/investigation/TradeNotice';
import { investigationQueryKey } from '@/hooks/useInvestigationQuery';
import { roomPlayersQueryKey } from '@/hooks/useRoomPlayersQuery';
import { getQueryClient } from '@/lib/react-query/getQueryClient';
import { createClient } from '@/lib/supabase/server';
import { getPhase, parseRound, phaseHref } from '@/utils/game';

export default async function InvestigationPage({
  params,
}: PageProps<'/rooms/[code]/investigation/[round]'>) {
  const { code: rawCode, round: rawRound } = await params;
  const code = rawCode.toUpperCase();
  const round = parseRound(rawRound);
  if (!round) notFound();
  const { phase, next } = getPhase(`investigation-${round}`);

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
        <InvestigationProvider code={code} roomId={room.id} myId={myId} round={round}>
          <AlbumProvider code={code} roomId={room.id} phase={`investigation-${round}`}>
            <InvestigationBar label={phase.label} />
            <main className="grid flex-1 gap-6 px-6 py-6 md:grid-cols-[minmax(0,1fr)_auto] md:gap-3 md:px-4 lg:grid-cols-[minmax(0,1fr)_320px_auto] lg:max-xl:has-[>.notebook-open]:grid-cols-[minmax(0,1fr)_auto] xl:gap-5 xl:px-6 xl:has-[>.notebook-open]:grid-cols-[minmax(0,1fr)_296px_auto] lg:max-xl:[&>.notebook-open]:[grid-area:1/2/3/3]">
              <div className="flex min-w-0 flex-col gap-6">
                <CurrentPlace />
                <InvestigationMessage />
              </div>
              <aside className="flex min-w-0 flex-col gap-6 md:max-lg:col-start-1">
                <TradeNotice />
                <PeopleHere />
                <MyClues />
                <ShownClues />
                {/* TODO: 단계 넘기기가 DB와 연결되면 자동으로 이동하고 이 링크는 지운다. */}
                {next && (
                  <ButtonLink href={phaseHref(code, next)} size="sm" variant="ghost">
                    다음: {next.label}
                  </ButtonLink>
                )}
              </aside>
              <Notebook code={code} roomId={room.id} myId={myId} phase={`investigation-${round}`} />
            </main>
          </AlbumProvider>
        </InvestigationProvider>
      </GameTheme>
    </HydrationBoundary>
  );
}
