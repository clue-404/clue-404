import { PHASES, ROUNDS } from '@/constants';
import type { Phase, PhaseKey, Round } from '@/types';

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
