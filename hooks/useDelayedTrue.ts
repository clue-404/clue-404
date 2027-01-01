import { useEffect, useState } from 'react';

/** value가 delayMs 동안 계속 true일 때만 true를 돌려준다. false로 바뀌면 바로 false가 된다. */
export function useDelayedTrue(value: boolean, delayMs: number) {
  const [elapsed, setElapsed] = useState(false);

  useEffect(() => {
    if (!value) return;
    const timer = setTimeout(() => setElapsed(true), delayMs);
    return () => {
      clearTimeout(timer);
      setElapsed(false);
    };
  }, [value, delayMs]);

  return value && elapsed;
}
