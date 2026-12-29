import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getScenario } from '@/apis/scenarios';
import { Card, CardLabel } from '@/components/common';
import { CreateRoomButton } from '@/components/scenarios/CreateRoomButton';
import { createClient } from '@/lib/supabase/server';
import { mockScenario } from '@/mocks/lobby';
import { mockScenarioList } from '@/mocks/scenarios';

export default async function ScenarioPage({ params }: PageProps<'/scenarios/[id]'>) {
  const { id } = await params;
  const scenario = await getScenario(await createClient(), id);
  if (!scenario) notFound();

  // TODO: 소개, 플레이 시간, 등장인물은 아직 목업이다. 등장인물 목업은 블랙우드만 있다.
  const summary = mockScenarioList.find((s) => s.id === scenario.id);
  const characters = scenario.id === 'blackwood' ? mockScenario.characters : [];

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-12 px-6 py-16">
      <Link href="/" className="text-body-sm text-ink-muted hover:text-ink">
        ← 이야기 목록
      </Link>

      <div className="grid gap-10 md:grid-cols-[240px_minmax(0,1fr)]">
        {/* TODO: 표지 이미지가 생기면 바꾼다. */}
        <div className="flex aspect-[3/4] flex-col justify-end rounded-md border border-line bg-surface-raised p-5">
          <span className="text-heading text-ink">{scenario.title}</span>
        </div>

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <CardLabel>Scenario</CardLabel>
            <h1 className="text-title sm:text-display">{scenario.title}</h1>
            {summary && <p className="text-body text-ink-muted">{summary.logline}</p>}
            <p className="text-caption text-ink-muted">
              {scenario.max_players}인
              {summary && ` · ${summary.turns}턴과 최종 투표 · 약 ${summary.minutes}분`}
            </p>
          </div>
          <div className="max-w-sm">
            <CreateRoomButton scenarioId={scenario.id} />
          </div>
        </div>
      </div>

      {characters.length > 0 && (
        <section aria-labelledby="characters-heading" className="flex flex-col gap-4">
          <h2 id="characters-heading" className="text-heading">
            등장인물
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {characters.map((c) => (
              <li key={c.id}>
                <Card className="flex h-full flex-col gap-1 p-5">
                  <span className="text-body font-medium text-ink">{c.name}</span>
                  <span className="text-caption text-ink-muted">{c.role}</span>
                  <p className="mt-2 text-body-sm text-ink-muted">{c.intro}</p>
                </Card>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
