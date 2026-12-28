# mystery

## 시작하기

```bash
pnpm install
pnpm dev
```

## 환경 변수

`.env.example`을 `.env.local`로 복사하고 Supabase 프로젝트 값을 넣는다. (Project Settings → Data API / API Keys)

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

## 스크립트

- `pnpm lint` / `pnpm lint:fix` — ESLint
- `pnpm format` / `pnpm format:check` — Prettier

## 폴더 구조

- `app/`: 라우트(page, layout)
- `components/`: 컴포넌트 (`common`, `layout`, 페이지별 폴더)
- `apis/`: Supabase 요청 함수
- `hooks/`: React Query·Realtime 훅
- `constants/`, `types/`, `utils/`: 상수, 공용 타입, 함수
- `lib/`: Supabase·React Query 클라이언트 설정
- `mocks/`: 서버 연동 전 임시 데이터

자세한 규칙은 `CLAUDE.md`를 따른다.
