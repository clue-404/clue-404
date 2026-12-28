import { ButtonLink, CardLabel } from '@/components/common';

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-4 px-6 py-16">
      <CardLabel>404</CardLabel>
      <h1 className="text-title">찾는 페이지가 없어요</h1>
      <p className="text-body text-ink-muted">주소가 바뀌었거나 이미 끝난 방일 수 있어요.</p>
      <ButtonLink href="/" className="mt-4 self-start">
        처음으로
      </ButtonLink>
    </main>
  );
}
