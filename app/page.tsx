import { getScenarios } from '@/apis/scenarios';
import { CardLabel } from '@/components/common';
import { JoinByCodeForm } from '@/components/home/JoinByCodeForm';
import { ComingSoonBook, ScenarioBook } from '@/components/home/ScenarioBook';
import { createClient } from '@/lib/supabase/server';
import { mockScenarioList } from '@/mocks/scenarios';

export default async function Home() {
  const scenarios = await getScenarios(await createClient());

  return (
    <>
      <header className="border-b border-line">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-6 py-4">
          <span className="font-mono text-label tracking-widest text-ink uppercase">mystery</span>
          <JoinByCodeForm />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-col gap-12 px-6 py-16">
        <section className="flex flex-col gap-3">
          <CardLabel>Murder mystery</CardLabel>
          <h1 className="text-title sm:text-display">오늘 밤, 누가 범인인가</h1>
          <p className="text-body text-ink-muted">
            이야기를 하나 골라 방을 만들고, 친구에게 코드를 보내요.
          </p>
        </section>

        <section aria-labelledby="shelf-heading" className="flex flex-col gap-6">
          <h2 id="shelf-heading" className="text-heading">
            이야기 고르기
          </h2>
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
            {scenarios.map((s) => (
              <ScenarioBook
                key={s.id}
                id={s.id}
                title={s.title}
                maxPlayers={s.max_players}
                // TODO: 플레이 시간은 아직 목업이다.
                minutes={mockScenarioList.find((m) => m.id === s.id)?.minutes}
              />
            ))}
            <ComingSoonBook />
          </div>
        </section>
      </main>
    </>
  );
}
