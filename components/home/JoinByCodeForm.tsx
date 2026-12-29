'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/common';
import { ROOM_CODE_LENGTH, ROOM_CODE_PATTERN } from '@/constants';
import { cn } from '@/utils/cn';

/** 방 코드를 입력하면 그 방으로 이동한다. 닉네임은 방에서 받는다. */
export function JoinByCodeForm() {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [error, setError] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!ROOM_CODE_PATTERN.test(code)) {
      setError(true);
      return;
    }
    router.push(`/rooms/${code}`);
  };

  return (
    <form onSubmit={submit} className="flex items-start gap-2" aria-label="코드로 참가">
      <div className="flex flex-col gap-1">
        <label htmlFor="room-code" className="sr-only">
          방 코드
        </label>
        <input
          id="room-code"
          placeholder="방 코드"
          maxLength={ROOM_CODE_LENGTH}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          value={code}
          onChange={(e) => {
            setError(false);
            setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''));
          }}
          aria-invalid={error || undefined}
          aria-describedby={error ? 'room-code-error' : undefined}
          className={cn(
            'h-9 w-28 rounded-md border bg-surface px-3 font-mono text-body-sm tracking-widest text-ink placeholder:font-sans placeholder:tracking-normal placeholder:text-ink-muted',
            error ? 'border-accent' : 'border-line-strong',
          )}
        />
        {error && (
          <p id="room-code-error" className="text-caption text-accent-text">
            영문과 숫자 4자리예요
          </p>
        )}
      </div>
      <Button type="submit" size="sm">
        참가
      </Button>
    </form>
  );
}
