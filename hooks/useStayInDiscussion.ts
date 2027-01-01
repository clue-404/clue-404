import { useEffect } from 'react';
import { stayInDiscussion } from '@/apis/discussion';

/** DB는 30초 동안 신호가 없으면 접속이 끊긴 것으로 본다. 한두 번 놓쳐도 괜찮게 자주 보낸다. */
const SIGNAL_INTERVAL = 8000;

/** 토론 화면을 열어 둔 동안 접속해 있다고 알린다. */
export function useStayInDiscussion(code: string) {
  useEffect(() => {
    // 실패해도 곧 다시 보내므로 알리지 않는다.
    const signal = () => void stayInDiscussion(code).catch(() => {});
    signal();
    const id = window.setInterval(signal, SIGNAL_INTERVAL);
    // 다른 탭에 오래 있으면 브라우저가 타이머를 늦추므로 돌아오자마자 보낸다.
    document.addEventListener('visibilitychange', signal);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', signal);
    };
  }, [code]);
}
