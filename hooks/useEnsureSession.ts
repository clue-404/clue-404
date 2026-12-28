import { useMutation } from '@tanstack/react-query';
import { ensureSession } from '@/apis/auth';

/** 방 만들기·참가 전에 로그인 상태를 보장한다. */
export function useEnsureSession() {
  return useMutation({ mutationFn: ensureSession });
}
