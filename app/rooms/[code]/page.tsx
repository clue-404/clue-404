import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { notFound } from 'next/navigation';
import { getRoom, getRoomPlayers } from '@/apis/rooms';
import { Card, CardLabel } from '@/components/common';
import { CopyCodeButton } from '@/components/rooms/CopyCodeButton';
import { JoinRoomModal } from '@/components/rooms/JoinRoomModal';
import { WaitingRoomPanel } from '@/components/rooms/WaitingRoomPanel';
import { roomPlayersQueryKey } from '@/hooks/useRoomPlayersQuery';
import { getQueryClient } from '@/lib/react-query/getQueryClient';
import { createClient } from '@/lib/supabase/server';
import { mockScenario } from '@/mocks/lobby';
import { mockScenarioList } from '@/mocks/scenarios';

export default async function RoomPage({ params }: PageProps<'/rooms/[code]'>) {
  const code = (await params).code.toUpperCase();
  const supabase = await createClient();

  const { data: auth } = await supabase.auth.getClaims();
  const myId = auth?.claims.sub;
  // 로그인하지 않았거나 참가하지 않은 방은 RLS 때문에 보이지 않는다. 닉네임을 받고 참가시킨다.
  const room = myId ? await getRoom(supabase, code) : null;
  if (!myId || !room) {
    return (
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-3 px-6 py-16">
        <CardLabel>Room · {code}</CardLabel>
        <JoinRoomModal code={code} />
      </main>
    );
  }
  if (!room.scenario) notFound();

  const queryClient = getQueryClient();
  await queryClient.prefetchQuery({
    queryKey: roomPlayersQueryKey(code),
    queryFn: () => getRoomPlayers(supabase, room.id),
  });

  const { scenario } = room;
  // TODO: 시나리오 소개, 인물, 진행 방식은 아직 목업이다.
  const summary = mockScenarioList.find((s) => s.id === scenario.id);
  const rules = mockScenario;

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-12 px-6 py-16">
      <header className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex max-w-2xl flex-col gap-3">
          <CardLabel>Room · {code}</CardLabel>
          <h1 className="text-title sm:text-display">{scenario.title}</h1>
          {summary && <p className="text-body text-ink-muted">{summary.logline}</p>}
          <p className="text-caption text-ink-muted">
            {scenario.max_players}인
            {summary && ` · ${summary.turns}턴과 최종 투표 · 약 ${summary.minutes}분`}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="font-mono text-heading tracking-widest text-ink">{code}</span>
          <CopyCodeButton code={code} />
        </div>
      </header>

      <HydrationBoundary state={dehydrate(queryClient)}>
        <WaitingRoomPanel
          code={code}
          roomId={room.id}
          myId={myId}
          maxPlayers={scenario.max_players}
          rules={
            <Card className="flex flex-col gap-3 p-5">
              <h2 className="text-heading">진행 방식</h2>
              <ul className="flex flex-col gap-2 text-body-sm text-ink-muted">
                <li>턴 {rules.turns}번이 끝나면 범인을 투표해요.</li>
                <li>
                  턴마다 개인방({rules.rooms.join(', ')})이나 공유방으로 이동해 단서를 찾아요.
                </li>
                <li>
                  턴마다 토큰 {rules.tokensPerTurn}개를 받아요. 일반 카드는 {rules.cardCost.normal}
                  개, 중요한 카드는 {rules.cardCost.important}개가 들어요.
                </li>
                <li>남은 토큰은 다음 턴으로 넘어가지 않아요.</li>
              </ul>
            </Card>
          }
        />
      </HydrationBoundary>
    </main>
  );
}
