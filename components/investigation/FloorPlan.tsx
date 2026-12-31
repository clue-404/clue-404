import Image from 'next/image';
import type { ReactNode } from 'react';
import { LockIcon } from '@/components/investigation/icons';
import type { InvestigationPlace } from '@/types';
import { cn } from '@/utils/cn';

export interface FloorPlanProps {
  places: InvestigationPlace[];
  /** 이야기를 만든 사람이 올린 도면 그림(7:5). 없으면 네모난 방으로 보여준다. */
  imagePath: string | null;
  disabled: boolean;
  onEnter: (placeId: string) => void;
  /** 중앙홀 안에 보여줄 사람들 */
  children: ReactNode;
}

/** 위에서 내려다본 도면. 가운데 중앙홀에 사람들이 서 있고, 방을 누르면 들어간다. */
export function FloorPlan({ places, imagePath, disabled, onEnter, children }: FloorPlanProps) {
  const block = !imagePath && 'bg-surface-raised';
  return (
    <div className="relative aspect-[7/5] w-full overflow-hidden rounded-lg bg-surface">
      {imagePath && (
        <Image src={imagePath} alt="" fill unoptimized loading="eager" className="object-cover" />
      )}
      {places.map((place) => {
        const { x, y, width, height } = place.plan;
        const area = {
          left: `${x}%`,
          top: `${y}%`,
          width: `${width}%`,
          height: `${height}%`,
        };
        if (place.isHall) {
          return (
            <section key={place.id} aria-label={place.name} className="absolute p-1" style={area}>
              <div
                className={cn(
                  'flex size-full flex-col items-center gap-2 overflow-auto rounded-md p-3',
                  block,
                )}
              >
                <h2 className="text-title">{place.name}</h2>
                {children}
              </div>
            </section>
          );
        }
        const locked = place.lockedUntil !== null;
        return (
          <div key={place.id} className="absolute p-1" style={area}>
            <button
              type="button"
              disabled={disabled || locked}
              onClick={() => onEnter(place.id)}
              className={cn(
                'group flex size-full flex-col items-center justify-center gap-2 rounded-md transition-colors duration-150',
                block,
                locked ? 'cursor-not-allowed' : 'hover:bg-ink/10',
              )}
            >
              <span className="rounded-md bg-bg/85 px-4 py-1.5 text-body font-medium text-ink group-enabled:group-hover:bg-accent-soft">
                {place.name}
              </span>
              {locked && (
                <span className="flex items-center gap-1.5 rounded-md bg-bg/85 px-3 py-1 text-caption text-warning">
                  <LockIcon />문 잠김
                </span>
              )}
            </button>
          </div>
        );
      })}
    </div>
  );
}
