# mystery

## 시작하기

```bash
pnpm install
pnpm dev
```

## 환경 변수

`.env.local`에 Supabase 프로젝트 값을 넣는다. (Project Settings → Data API / API Keys)

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

## 스크립트

- `pnpm lint` / `pnpm lint:fix` — ESLint
- `pnpm format` / `pnpm format:check` — Prettier

## 폴더 구조

- `app/`: 라우트(page, layout)만 둔다.
- `components/common/`: 공통 컴포넌트(Button, TextField 등)
- `components/layout/`: Header, Footer 같은 레이아웃 컴포넌트
- `components/<페이지 이름>/`: 해당 페이지 전용 컴포넌트(`home`, `rooms` 등)
- `lib/`: 유틸리티와 목업 데이터
