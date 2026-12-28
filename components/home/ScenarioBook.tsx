import Link from 'next/link';

export interface ScenarioBookProps {
  id: string;
  title: string;
  maxPlayers: number;
  minutes?: number;
}

/** 서가에 꽂힌 책처럼 보이는 시나리오 카드. 누르면 상세로 간다. */
export function ScenarioBook({ id, title, maxPlayers, minutes }: ScenarioBookProps) {
  return (
    <Link href={`/scenarios/${id}`} className="group flex flex-col gap-3">
      {/* TODO: 표지 이미지가 생기면 바꾼다. 지금은 제목만 있는 단색 표지. */}
      <span className="flex aspect-[3/4] flex-col justify-end rounded-md border border-line bg-surface-raised p-4 transition-colors duration-150 group-hover:border-accent">
        <span className="text-heading text-ink">{title}</span>
      </span>
      <span className="text-caption text-ink-muted">
        {maxPlayers}인{minutes && ` · 약 ${minutes}분`}
      </span>
    </Link>
  );
}

/** 아직 나오지 않은 시나리오 자리 */
export function ComingSoonBook() {
  return (
    <span className="flex flex-col gap-3" aria-hidden>
      <span className="flex aspect-[3/4] items-center justify-center rounded-md border border-dashed border-line p-4">
        <span className="text-caption text-ink-muted">새 이야기 준비 중</span>
      </span>
    </span>
  );
}
