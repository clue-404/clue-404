import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '게임',
};

export default function RoomLayout({ children }: LayoutProps<'/rooms/[code]'>) {
  return children;
}
