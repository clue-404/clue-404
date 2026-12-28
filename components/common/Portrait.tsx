import Image from 'next/image';
import { cn } from '@/utils/cn';

export interface PortraitProps {
  name: string;
  /** 초상화 이미지 경로. 없으면 이름 첫 글자를 보여준다. */
  src?: string;
  /** card: 3:4 세로 카드, avatar: 작은 동그라미 */
  shape?: 'card' | 'avatar';
  className?: string;
}

/** 인물 초상화. 이미지가 준비되기 전에는 이니셜 자리표시를 쓴다. */
export function Portrait({ name, src, shape = 'card', className }: PortraitProps) {
  const isAvatar = shape === 'avatar';
  return (
    <span
      className={cn(
        'relative flex shrink-0 items-center justify-center overflow-hidden bg-surface-raised text-ink-muted',
        isAvatar ? 'size-8 rounded-full text-caption' : 'aspect-[3/4] w-full rounded-md text-title',
        className,
      )}
    >
      {src ? (
        <Image
          src={src}
          alt={name}
          fill
          sizes={isAvatar ? '32px' : '(min-width: 640px) 240px, 50vw'}
          className="object-cover"
        />
      ) : (
        <span aria-hidden>{name.slice(0, 1)}</span>
      )}
    </span>
  );
}
