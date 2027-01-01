import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getRoom } from '@/apis/rooms';
import { CardLabel } from '@/components/common';
import { GameHeader } from '@/components/layout/GameHeader';
import { PhaseSync } from '@/components/layout/PhaseSync';
import { createClient } from '@/lib/supabase/server';
import { intro } from '@/mocks/game';
import { mockScenario } from '@/mocks/lobby';
import type { RoomPhase } from '@/types';
import { roomPhaseHref } from '@/utils/game';

export const metadata: Metadata = { title: '사건 개요' };

export default async function StoryPage({ params }: PageProps<'/rooms/[code]/story'>) {
  const code = (await params).code.toUpperCase();
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const myId = auth?.claims.sub;
  const room = myId ? await getRoom(supabase, code) : null;
  // 참가하지 않은 사람은 대기실에서 닉네임을 정하고 들어온다.
  if (!myId || !room) redirect(`/rooms/${code}`);
  // 사건 개요 단계가 아니면 방이 지금 있는 단계로 보낸다.
  if (room.phase !== 'story') redirect(roomPhaseHref(code, room.phase as RoomPhase));

  return (
    <>
      <PhaseSync code={code} phase="story" />
      <GameHeader code={code} phase="story" isHost={room.host_id === myId} />
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-6 py-16">
        <div className="flex flex-col gap-3">
          <CardLabel>Case file · 01</CardLabel>
          <h2 className="text-title sm:text-display">{mockScenario.title}</h2>
        </div>
        <div className="flex flex-col gap-5 text-body text-ink">
          {intro.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <p className="text-caption text-ink-muted">
          모두 읽으면 방장이 다음 단계로 넘겨요. 다음 단계에서 내 인물의 소개서를 확인해요.
        </p>
      </main>
    </>
  );
}
