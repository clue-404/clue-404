'use client';

import Image from 'next/image';
import { useState } from 'react';
import { Button } from '@/components/common';
import { LeavePlaceModal } from '@/components/investigation/LeavePlaceModal';
import { useInvestigation } from '@/hooks/useInvestigation';
import { formatSeconds } from '@/utils/time';

/** 방 안의 모습과 문 */
export function PlaceScene() {
  const {
    code,
    game,
    here: place,
    lockRemaining,
    lockableIn,
    disabled,
    lock,
    unlock,
    move,
  } = useInvestigation();
  const [leaving, setLeaving] = useState(false);
  const coolingDown = place.lockableAt !== null && lockableIn !== 0;

  // 문이 잠겼을 때만 확인받는다. 나가면 잠금이 풀리기 때문이다.
  const leave = () => {
    const hall = game.places.find((p) => p.isHall);
    if (place.lockedUntil !== null) setLeaving(true);
    else if (hall) move.mutate({ code, placeId: hall.id });
  };

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center gap-4">
        <Button size="sm" variant="soft" disabled={disabled} onClick={leave}>
          중앙홀로 나가기
        </Button>
        <h2 className="text-heading">{place.name}</h2>
        <div className="ml-auto flex items-center gap-3">
          {place.lockedUntil !== null ? (
            <>
              <span className="text-caption text-warning">
                문 잠김 {lockRemaining !== null && formatSeconds(lockRemaining)}
              </span>
              <Button
                size="sm"
                variant="soft"
                disabled={disabled}
                onClick={() => unlock.mutate({ code })}
              >
                문 열기
              </Button>
            </>
          ) : (
            <>
              {coolingDown && lockableIn !== null && (
                <span className="text-caption text-ink-muted">
                  {lockableIn}초 뒤에 다시 잠글 수 있어요
                </span>
              )}
              <Button
                size="sm"
                variant="soft"
                disabled={disabled || coolingDown}
                onClick={() => lock.mutate({ code })}
              >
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
      {leaving && <LeavePlaceModal onClose={() => setLeaving(false)} />}
    </section>
  );
}
