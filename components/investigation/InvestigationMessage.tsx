'use client';

import { useInvestigation } from '@/hooks/useInvestigation';

/** 조사가 끝났거나 방금 한 행동이 안 됐을 때의 안내 */
export function InvestigationMessage() {
  const { closed, error } = useInvestigation();
  return (
    <p role="alert" className="min-h-6 text-body-sm text-warning">
      {closed ? '조사 시간이 끝났어요' : error}
    </p>
  );
}
