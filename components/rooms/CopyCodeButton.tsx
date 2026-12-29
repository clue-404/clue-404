'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/common';

/** 방 코드를 클립보드에 복사한다. 받은 사람은 로비에서 코드를 입력해 참가한다. */
export function CopyCodeButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      // 클립보드 권한이 없으면 아무것도 하지 않는다.
    }
  };

  return (
    <Button size="sm" onClick={copyCode}>
      {copied ? '복사했어요' : '코드 복사'}
    </Button>
  );
}
