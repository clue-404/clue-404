'use client';

import { Notebook, type NotebookProps } from '@/components/notebook/Notebook';
import { useDiscussion } from '@/hooks/useDiscussion';

/** 토론 중의 수첩. 적어 둔 줄을 내 대시보드에 올릴 수 있다. */
export function DiscussionNotebook(props: Omit<NotebookProps, 'onPlace'>) {
  const { addItem } = useDiscussion();
  return <Notebook {...props} onPlace={(note) => addItem({ note })} />;
}
