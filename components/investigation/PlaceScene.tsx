import Image from 'next/image';
import { Button } from '@/components/common';
import type { InvestigationPlace } from '@/types';
import { formatSeconds } from '@/utils/time';

export interface PlaceSceneProps {
  place: InvestigationPlace;
  /** 문이 잠겨 있으면 풀리기까지 남은 시간(초) */
  lockRemaining: number | null;
  /** 두 명 이상 있어야 잠글 수 있다 */
  canLock: boolean;
  disabled: boolean;
  onLeave: () => void;
  onLock: () => void;
  onUnlock: () => void;
}

/** 방 안의 모습과 문 */
export function PlaceScene({
  place,
  lockRemaining,
  canLock,
  disabled,
  onLeave,
  onLock,
  onUnlock,
}: PlaceSceneProps) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center gap-4">
        <Button size="sm" variant="soft" disabled={disabled} onClick={onLeave}>
          중앙홀로 나가기
        </Button>
        <h2 className="text-heading">{place.name}</h2>
        <div className="ml-auto flex items-center gap-3">
          {place.lockedUntil !== null ? (
            <>
              <span className="text-caption text-warning">
                문 잠김 {lockRemaining !== null && formatSeconds(lockRemaining)}
              </span>
              <Button size="sm" variant="soft" disabled={disabled} onClick={onUnlock}>
                문 열기
              </Button>
            </>
          ) : (
            <>
              {!canLock && (
                <span className="text-caption text-ink-muted">
                  두 명 이상 있으면 문을 잠글 수 있어요
                </span>
              )}
              <Button size="sm" variant="soft" disabled={disabled || !canLock} onClick={onLock}>
                문 잠그기
              </Button>
            </>
          )}
        </div>
      </div>
      <div className="relative flex aspect-[16/7] items-center justify-center overflow-hidden rounded-lg bg-surface">
        {place.imagePath ? (
          <Image
            src={place.imagePath}
            alt={place.name}
            fill
            unoptimized
            loading="eager"
            className="object-cover"
          />
        ) : (
          <span aria-hidden className="text-display text-ink-muted">
            {place.name}
          </span>
        )}
      </div>
    </section>
  );
}
