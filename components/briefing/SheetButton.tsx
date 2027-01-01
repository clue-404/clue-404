'use client';

import { useEffect, useMemo, useState } from 'react';
import { CharacterBook } from '@/components/briefing/CharacterBook';
import { Button } from '@/components/common';
import { SHEET_UNAVAILABLE_MESSAGES } from '@/constants';
import { useMySheetQuery } from '@/hooks/useMySheetQuery';
import { sheetToBookBlocks } from '@/utils/book';

const storageKey = (code: string) => `sheet-spread:${code}`;

/** 읽던 장. 단계가 바뀌어 화면이 넘어가도 이어서 읽게 브라우저에 적어 둔다. */
function readSpread(code: string) {
  try {
    const saved = Number(sessionStorage.getItem(storageKey(code)));
    return Number.isInteger(saved) && saved > 0 ? saved : 0;
  } catch {
    return 0;
  }
}

function writeSpread(code: string, spread: number) {
  try {
    sessionStorage.setItem(storageKey(code), String(spread));
  } catch {
    // 저장하지 못해도 책은 그대로 읽을 수 있다.
  }
}

/** 게임 중에 내 인물 소개서를 다시 펼쳐 보는 버튼. 책은 하던 화면 위에 뜬다. */
export function SheetButton({ code }: { code: string }) {
  const [open, setOpen] = useState(false);
  const [spread, setSpread] = useState(0);
  const { data: mine, isError } = useMySheetQuery(code, open);
  const blocks = useMemo(
    () => (mine?.status === 'ready' ? sheetToBookBlocks(mine.sheet) : []),
    [mine],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <Button
        size="sm"
        onClick={() => {
          setSpread(readSpread(code));
          setOpen(true);
        }}
      >
        내 소개서
      </Button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="내 인물 소개서"
          className="fixed inset-0 z-30 flex flex-col gap-4 bg-overlay p-6 backdrop-blur-sm"
        >
          <div className="flex justify-end">
            <Button size="sm" autoFocus onClick={() => setOpen(false)}>
              닫기
            </Button>
          </div>
          {mine?.status === 'ready' ? (
            <CharacterBook
              character={mine.character}
              blocks={blocks}
              initialSpread={spread}
              onSpreadChange={(next) => {
                setSpread(next);
                writeSpread(code, next);
              }}
              className="w-full flex-1"
            />
          ) : (
            <p className="m-auto text-body text-ink-muted" aria-live="polite">
              {isError
                ? '소개서를 불러오지 못했어요. 잠시 후 다시 열어요'
                : mine
                  ? SHEET_UNAVAILABLE_MESSAGES[mine.status]
                  : '소개서를 펼치는 중이에요'}
            </p>
          )}
        </div>
      )}
    </>
  );
}
