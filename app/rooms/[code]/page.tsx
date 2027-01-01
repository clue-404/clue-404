import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { notFound } from 'next/navigation';
import { getRoom, getRoomPlayers } from '@/apis/rooms';
import { getScenarioCharacters } from '@/apis/scenarios';
import { CardLabel } from '@/components/common';
import { ChatDock } from '@/components/rooms/ChatDock';
import { CopyCodeButton } from '@/components/rooms/CopyCodeButton';
import { JoinRoomModal } from '@/components/rooms/JoinRoomModal';
import { LeaveRoomButton } from '@/components/rooms/LeaveRoomButton';
import { RulesButton } from '@/components/rooms/RulesButton';
import { WaitingRoomPanel } from '@/components/rooms/WaitingRoomPanel';
import { roomMessagesQueryOptions } from '@/hooks/useRoomMessagesQuery';
import { roomPlayersQueryKey } from '@/hooks/useRoomPlayersQuery';
import { getQueryClient } from '@/lib/react-query/getQueryClient';
import { createClient } from '@/lib/supabase/server';
import { PhaseSync } from '@/components/layout/PhaseSync';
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

  const { scenario } = room;
  const queryClient = getQueryClient();
  const [characters] = await Promise.all([
    getScenarioCharacters(supabase, scenario.id, { playableOnly: true }),
    queryClient.prefetchQuery({
      queryKey: roomPlayersQueryKey(code),
      queryFn: () => getRoomPlayers(supabase, room.id),
    }),
    queryClient.prefetchInfiniteQuery(roomMessagesQueryOptions(code, room.id, () => supabase)),
  ]);

  // TODO: 시나리오 소개와 진행 방식은 아직 목업이다.
  const summary = mockScenarioList.find((s) => s.id === scenario.id);
  const rules = mockScenario;

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PhaseSync code={code} phase="lobby" />
      <ChatDock code={code} roomId={room.id} myId={myId}>
        <header className="border-b border-line">
          <div className="grid w-full grid-cols-[1fr_auto_1fr] items-center gap-4 px-6 py-3">
            <div>
              <LeaveRoomButton code={code} roomId={room.id} myId={myId} />
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-heading tracking-widest text-ink">{code}</span>
              <CopyCodeButton code={code} />
            </div>
            <div className="flex min-w-0 items-center justify-end gap-2">
              <p className="hidden truncate text-caption text-ink-muted sm:block">
                {scenario.title}
              </p>
              <RulesButton>
                <ul className="flex flex-col gap-2 text-body-sm text-ink-muted">
                  <li>턴 {rules.turns}번이 끝나면 범인을 투표해요.</li>
                  <li>
                    턴마다 개인방({rules.rooms.join(', ')})이나 공유방으로 이동해 단서를 찾아요.
                  </li>
                  <li>
                    턴마다 토큰 {rules.tokensPerTurn}개를 받아요. 일반 카드는{' '}
                    {rules.cardCost.normal}
                    개, 중요한 카드는 {rules.cardCost.important}개가 들어요.
                  </li>
                  <li>남은 토큰은 다음 턴으로 넘어가지 않아요.</li>
                </ul>
              </RulesButton>
            </div>
          </div>
        </header>

        <main className="flex w-full flex-1 flex-col gap-8 px-6 pt-6">
          <section className="flex flex-col gap-2 rounded-lg border border-line bg-surface-raised px-6 py-5">
            <CardLabel>Case file · {code}</CardLabel>
            <h1 className="text-title">{scenario.title}</h1>
            {summary && <p className="max-w-2xl text-body text-ink-muted">{summary.logline}</p>}
            <p className="text-caption text-ink-muted">
              {scenario.max_players}인
              {summary && ` · ${summary.turns}턴과 최종 투표 · 약 ${summary.minutes}분`}
            </p>
          </section>

          <WaitingRoomPanel
            code={code}
            roomId={room.id}
            myId={myId}
            maxPlayers={scenario.max_players}
            characters={characters}
          />
        </main>
      </ChatDock>
    </HydrationBoundary>
  );
}
