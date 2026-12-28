'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/common';

export function InviteLinkButton() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      // 클립보드 권한이 없으면 아무것도 하지 않는다.
    }
  };

  return (
    <Button size="sm" onClick={copyInvite}>
      {copied ? '복사했어요' : '초대 링크 복사'}
    </Button>
  );
}
