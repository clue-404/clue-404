import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getRoom, getRoomPlayers } from '@/apis/rooms';
import { getScenarioCharacters } from '@/apis/scenarios';
import { getMyVote } from '@/apis/votes';
import { GameHeader } from '@/components/layout/GameHeader';
import { GameNotice } from '@/components/layout/GameNotice';
import { VotePanel } from '@/components/vote/VotePanel';
import { myVoteQueryKey } from '@/hooks/useMyVoteQuery';
import { roomPlayersQueryKey } from '@/hooks/useRoomPlayersQuery';
import { getQueryClient } from '@/lib/react-query/getQueryClient';
import { createClient } from '@/lib/supabase/server';
import { everyoneVoted } from '@/utils/vote';

export const metadata: Metadata = { title: '범인 지목' };

export default async function VotePage({ params }: PageProps<'/rooms/[code]/vote'>) {
  const code = (await params).code.toUpperCase();
  const supabase = await createClient();

  const { data: auth } = await supabase.auth.getClaims();
  const myId = auth?.claims.sub;
  // 로그인하지 않았거나 참가하지 않은 방은 RLS 때문에 보이지 않는다.
  const room = myId ? await getRoom(supabase, code) : null;
  if (!myId || !room?.scenario) {
    return (
      <GameNotice code={code} phase="vote" message="참가한 방에서만 범인을 지목할 수 있어요." />
    );
  }

  const queryClient = getQueryClient();
  const [characters, players] = await Promise.all([
    getScenarioCharacters(supabase, room.scenario.id, { playableOnly: true }),
    queryClient.fetchQuery({
      queryKey: roomPlayersQueryKey(code),
      queryFn: () => getRoomPlayers(supabase, room.id),
    }),
    queryClient.prefetchQuery({
      queryKey: myVoteQueryKey(code),
      queryFn: () => getMyVote(supabase, room.id),
    }),
  ]);

  // 이미 모두 낸 방은 바로 진상 공개로 보낸다.
  if (everyoneVoted(players)) redirect(`/rooms/${code}/result`);

  return (
    <>
      <GameHeader code={code} phase="vote" />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 py-12">
        <section className="flex flex-col gap-2">
          <h2 className="text-title">범인이라고 생각하는 사람을 골라요</h2>
          <p className="text-body-sm text-ink-muted">
            한 번 제출하면 바꿀 수 없어요. 모두 제출하면 진상이 공개돼요.
          </p>
        </section>

        <HydrationBoundary state={dehydrate(queryClient)}>
          <VotePanel code={code} roomId={room.id} myId={myId} characters={characters} />
        </HydrationBoundary>
      </main>
    </>
  );
}
