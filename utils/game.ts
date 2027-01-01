import { PHASES, ROUNDS } from '@/constants';
import type { Phase, PhaseKey, RoomPhase, Round } from '@/types';

export function parseRound(value: string): Round | null {
  const n = Number(value);
  return ROUNDS.includes(n as Round) ? (n as Round) : null;
}

export function phaseHref(code: string, phase: Phase) {
  return `/rooms/${code}/${phase.path}`;
}

export function getPhase(key: PhaseKey) {
  const index = PHASES.findIndex((p) => p.key === key);
  return { phase: PHASES[index], index, next: PHASES[index + 1] };
}

/** 방이 지금 있는 단계의 화면 주소. 대기실은 방 주소 그대로다. */
export function roomPhaseHref(code: string, phase: RoomPhase) {
  return phase === 'lobby' ? `/rooms/${code}` : phaseHref(code, getPhase(phase).phase);
}
