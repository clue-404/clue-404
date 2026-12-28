import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '대기실 · mystery',
};

export default function RoomLayout({ children }: LayoutProps<'/rooms/[code]'>) {
  return children;
}
