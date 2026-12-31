import type { ReactNode } from 'react';
import type { InvestigationPlace } from '@/types';
import { cn } from '@/utils/cn';

export interface FloorPlanProps {
  places: InvestigationPlace[];
  disabled: boolean;
  onEnter: (placeId: string) => void;
  /** 중앙홀 안에 보여줄 사람들 */
  children: ReactNode;
}

/** 위에서 내려다본 도면. 가운데 중앙홀에 사람들이 서 있고, 방을 누르면 들어간다. */
export function FloorPlan({ places, disabled, onEnter, children }: FloorPlanProps) {
  return (
    <div className="relative aspect-[4/3] w-full rounded-lg bg-surface">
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
              <div className="flex size-full flex-col items-center gap-2 overflow-auto rounded-md bg-surface-raised p-3">
                <h2 className="text-heading">{place.name}</h2>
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
                'flex size-full flex-col items-center justify-center gap-1 rounded-md bg-surface-raised transition-[filter] duration-150',
                locked ? 'cursor-not-allowed' : 'hover:brightness-125',
              )}
            >
              <span className="text-heading text-ink">{place.name}</span>
              <span className={cn('text-caption', locked ? 'text-warning' : 'text-ink-muted')}>
                {locked ? '문 잠김' : '들어가기'}
              </span>
            </button>
          </div>
        );
      })}
    </div>
  );
}
