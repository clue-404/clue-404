import { useSyncExternalStore } from 'react';

function subscribe(onChange: () => void) {
  const id = window.setInterval(onChange, 250);
  return () => window.clearInterval(id);
}

const currentSecond = () => Math.floor(Date.now() / 1000);
const serverSecond = () => null;

/**
 * endsAt까지 남은 시간(초). 서버에서 그릴 때는 null.
 * clockOffset은 서버 시각에서 이 기기 시각을 뺀 값(ms)이다.
 */
export function useRemainingSeconds(endsAt: string | null, clockOffset: number) {
  const second = useSyncExternalStore(subscribe, currentSecond, serverSecond);
  if (second === null || endsAt === null) return null;
  return Math.max(0, Math.ceil((Date.parse(endsAt) - clockOffset) / 1000 - second));
}
