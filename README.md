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

## 로컬 Supabase

DB 작업은 각자 컴퓨터의 로컬 Supabase로 한다. 실제 DB는 `main`에 머지된 마이그레이션으로만 바뀐다.

1. [Docker Desktop](https://www.docker.com/products/docker-desktop/)을 설치하고 실행한다.
2. 로컬 Supabase를 켠다. 처음 한 번은 이미지를 받느라 몇 분 걸린다.

   ```bash
   pnpm supabase start
   ```

3. 출력된 `API URL`과 `Publishable key`를 `.env.local`에 넣는다. 다시 보려면 `pnpm supabase status`.
4. 로컬 대시보드(Studio): http://127.0.0.1:54323

| 명령                                 | 하는 일                                                         |
| ------------------------------------ | --------------------------------------------------------------- |
| `pnpm supabase start` / `stop`       | 로컬 Supabase 켜기 / 끄기                                       |
| `pnpm supabase migration new <이름>` | `supabase/migrations/`에 새 마이그레이션 파일 만들기            |
| `pnpm supabase db reset`             | 로컬 DB를 지우고 마이그레이션과 `seed.sql`을 처음부터 다시 적용 |

- 테이블, RLS, DB 함수는 대시보드에서 직접 만들지 않고 마이그레이션 파일로만 만든다.
- 로컬 설정은 `supabase/config.jsonc`에 있다. 실제 프로젝트 설정(익명 로그인 등)은 대시보드에서 따로 바꿔야 한다.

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
