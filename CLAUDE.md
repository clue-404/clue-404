# 프로젝트 규칙

## 폴더 구조

기준: 우리 앱의 코드는 루트의 역할별 폴더에, 외부 라이브러리 설정만 `lib/`에 둔다.

```
app/          라우트 파일만 (page, layout, loading, not-found)
components/   컴포넌트
apis/         Supabase 요청 함수 (조회, RPC 호출). 예: getRoom, takeCard
hooks/        React Query 훅, Realtime 구독 훅. 예: useRoomQuery, useRoomState
constants/    상수 (진행 단계, 토큰 수, 방 코드 규칙)
types/        여러 파일에서 같이 쓰는 타입
utils/        함수 (범용 cn.ts, 게임 규칙 game.ts 등). 도메인별로 파일을 나눈다.
lib/          외부 라이브러리 설정 (supabase/, react-query/)
mocks/        서버 연동 전 임시 데이터. 실제 데이터로 바뀌면 지운다.
```

- `apis/`, `hooks/`는 첫 요청 코드를 만들 때 생긴다. 컴포넌트에서 `supabase`를 직접 부르지 않고 `apis/` 함수를 거친다.
- 상수 이름은 `UPPER_SNAKE_CASE`. `@/constants`에서 import한다.
- 타입은 `@/types`에서 import한다. 한 파일에서만 쓰는 타입(컴포넌트 props 등)은 그 파일 안에 둔다.

### 컴포넌트

- `components/common/`: 여러 페이지에서 같이 쓰는 공통 컴포넌트(Button, TextField, Badge, Card 등). `@/components/common`에서 import한다.
- `components/layout/`: Header, Footer처럼 페이지 틀을 이루는 컴포넌트, Provider
- `components/<페이지 이름>/`: 그 페이지에서만 쓰는 컴포넌트. 폴더 이름은 `app/` 아래 라우트 폴더 이름과 같게 한다.
  - 루트 페이지(`app/page.tsx`) → `components/home/`
  - `app/rooms/[code]/page.tsx` → `components/rooms/`
- 페이지 코드는 기본적으로 `page.tsx` 안에 직접 쓴다. 페이지 전체를 컴포넌트 하나로 감싸서 빼지 않고, 페이지 안에서 쓰이는 조각(카드, 목록 행 등)만 `components/<페이지 이름>/`으로 뺀다.
- `app/` 안에는 라우트 파일(page, layout, loading 등)만 두고, `_components` 폴더는 만들지 않는다.
- 파일 이름은 그 파일이 내보내는 대표 이름을 따른다.
  - 컴포넌트: PascalCase (`PlayerCard.tsx`, `GameHeader.tsx`). 파일 하나에 대표 컴포넌트 하나.
  - 훅: camelCase, `use`로 시작 (`useRoomState.ts`)
  - 유틸·함수: camelCase (`getQueryClient.ts`, `cn.ts`)
  - 폴더 이름(라우트 폴더, `components/` 아래 페이지 폴더)은 kebab-case (`not-found`, `components/rooms`)
  - Next.js 라우트 파일은 정해진 이름 그대로 쓴다 (`page.tsx`, `layout.tsx`, `loading.tsx`)
- macOS는 대소문자를 구분하지 않으므로, 대소문자만 바꾸는 이름 변경은 `git mv a.tsx tmp.tsx && git mv tmp.tsx A.tsx`처럼 두 번에 나눠 한다.

## 브랜치

- `main`은 보호된다. 직접 push할 수 없고 PR로만 머지하며, 리뷰 1명 승인과 CI 통과가 필요하다.
- 작업 브랜치 이름은 `<type>/<이슈번호>-<요약>`. 요약은 영어 kebab-case. 예: `feat/12-lobby-realtime`, `db/8-rooms-table`, `fix/21-timer-reset`
- 이슈 하나에 브랜치 하나. 머지한 브랜치는 지운다.

## 커밋 메시지

```
<type>: <요약>

- <변경 내용>
- <변경 내용>
```

- 제목은 `<type>: <요약>` 한 줄로, 한국어로 쓴다. 50자 안쪽, 끝에 마침표를 찍지 않는다.
- 요약은 "~ 추가", "~ 수정", "~ 제거"처럼 무엇을 했는지로 끝낸다. 예: `feat: 대기실 준비 상태 실시간 반영`
- 본문은 필요할 때만 쓴다. 제목 아래 한 줄을 비우고 `- `로 시작하는 목록으로 무엇을, 왜 바꿨는지 적는다.
- 커밋 하나에는 하나의 목적만 담는다. 성격이 다른 변경(예: 디자인 토큰 변경과 페이지 추가)은 나눠서 커밋한다.

| type       | 쓰는 경우                                                |
| ---------- | -------------------------------------------------------- |
| `feat`     | 새 기능, 새 페이지·컴포넌트                              |
| `fix`      | 버그 수정                                                |
| `design`   | 기능 변화 없는 스타일·UI 변경 (색, 간격, 레이아웃)       |
| `refactor` | 동작은 그대로 두고 코드 구조 변경 (폴더 이동, 함수 분리) |
| `db`       | Supabase 마이그레이션, 스키마·RLS·DB 함수 변경           |
| `chore`    | 설정, 의존성, 빌드 도구                                  |
| `docs`     | 문서만 변경 (README, CLAUDE.md)                          |
| `test`     | 테스트 추가·수정                                         |

## Pull Request

- 제목은 커밋 메시지 제목과 같은 형식(`<type>: <요약>`)으로 쓴다.
- 본문은 아래 템플릿을 따른다(`.github/pull_request_template.md`와 같은 내용, 바꿀 때는 둘 다 고친다). 해당 없는 섹션은 "없음"이라고 적고 지우지 않는다.
- `supabase/migrations/`가 바뀐 PR은 `main`에 머지되는 순간 운영 DB에 반영된다. "DB 변경" 섹션에 무엇이 바뀌는지, 기존 데이터에 영향이 있는지 반드시 적는다.

```markdown
## 개요

Closes #

<!-- 무엇을, 왜 바꿨는지 한두 문장 -->

## 변경 사항

-
-

## 확인 방법

<!-- 리뷰어가 직접 확인할 순서. 예: / 에서 방 만들기 → 대기실에서 인물 선택 → 게임 시작 -->

1.

## DB 변경

<!-- 마이그레이션, RLS, DB 함수 변경 내용과 기존 데이터 영향. 없으면 "없음" -->

## 체크리스트

- [ ] `pnpm lint`, `pnpm build` 통과
- [ ] 커밋 메시지 규칙을 지켰다
- [ ] 새 환경 변수가 있으면 README에 적었다
```

## Issue

작업은 GitHub 이슈로 관리한다. 템플릿은 `.github/ISSUE_TEMPLATE/`에 있고, 빈 이슈는 만들 수 없다.

| 템플릿               | 제목             | 라벨      | 쓰는 경우                               |
| -------------------- | ---------------- | --------- | --------------------------------------- |
| 기능 (`feature.yml`) | `feat: <요약>`   | `feature` | 새 기능, 새 화면                        |
| 버그 (`bug.yml`)     | `fix: <요약>`    | `bug`     | 의도와 다르게 동작하는 것               |
| 작업 (`task.yml`)    | `<type>: <요약>` | `task`    | design, refactor, db, chore, docs, test |

- 이슈 하나는 PR 하나로 끝낼 수 있는 크기로 쪼갠다.
- 기능 이슈에는 "완료 조건"을 확인 가능한 문장으로 쓴다. 예: "두 브라우저에서 같은 방에 들어가면 서로의 준비 상태가 새로고침 없이 바뀐다."
- 이슈를 처리하는 PR 본문 개요에 `Closes #<번호>`를 적어 머지 때 이슈가 닫히게 한다.

## 데이터 조회와 변경

- **첫 화면 데이터:** 서버 컴포넌트에서 `lib/supabase/server.ts`로 조회한다. 페이지 첫 데이터를 클라이언트 `useEffect`에서 fetch하지 않는다.
- **클라이언트 조회:** React Query(`useQuery`)로만 한다. 사용자 동작에 따른 조회(상세 보기, 더 불러오기, 검색)와 Realtime 재연결 후 재조회가 여기에 해당한다. `useEffect` + `fetch`/`supabase` 직접 호출로 조회하지 않는다.
- **실시간 상태:** Supabase Realtime으로 구독한다. 이벤트가 오면 `queryClient.setQueryData`로 해당 쿼리 캐시를 고치거나 `invalidateQueries`로 다시 받는다. 구독은 화면마다 따로 짜지 않고 공통 훅(예: `useRoomState`)으로 만든다.
- **변경:** 클라이언트에서 Supabase로 직접 보내고, `useMutation`으로 감싼다. 종류에 따라 방법을 나눈다.
  - **게임 동작**(카드 가져가기, 투표, 준비, 인물 선택, 단계 넘기기): DB 함수를 만들고 `supabase.rpc()`로 부른다. 토큰 잔액, 현재 단계, 카드가 아직 방에 있는지 같은 규칙 검사와 변경을 함수 하나 안에서 끝낸다. 클라이언트가 규칙을 판단하게 하지 않는다.
  - **내 데이터 단순 수정**(인물 노트, 닉네임): 테이블에 직접 `insert`/`update`하고, RLS로 본인 행만 고칠 수 있게 막는다.
  - **Server Action**: secret 키(service_role)가 필요한 작업, 외부 API 호출(결제, AI, 이메일), 변경 직후 서버에서 `redirect`나 쿠키 처리가 필요한 경우에만 쓴다. 게임 동작에는 쓰지 않는다. 한 단계 더 거쳐 느리고, Next 웹 밖의 클라이언트에서 재사용할 수 없다.
- **쿼리 키:** `['rooms', code]`, `['rooms', code, 'players']`처럼 배열로, 큰 단위부터 작은 단위 순서로 쓴다.
- **HTTP 클라이언트:** Supabase는 `supabase-js`로 통신한다. 그 밖의 요청은 기본 `fetch`를 쓴다. axios는 Supabase 밖에 별도 API 서버가 생기면 그때 도입한다.

## 보안 (RLS)

publishable 키는 브라우저에 공개되는 키다. 누구나 이 키로 Supabase에 직접 요청할 수 있으므로 RLS가 유일한 보안 장치다.

- 테이블을 만드는 마이그레이션에 RLS 정책을 반드시 같이 넣는다. 정책 없는 테이블은 아무도 읽지 못한다(프로젝트에서 새 테이블 RLS 자동 켜기를 사용).
- 테이블별 API 권한(`grant`)도 마이그레이션에서 직접 준다. 자동 부여는 꺼져 있다.
- **방 데이터:** 그 방 참가자만 읽는다.
- **개인 정보(인물 설정서, 개인 단서, 내가 가진 카드, 인물 노트):** 본인만 읽는다.
- **진상과 범인:** 진상 공개 단계 전까지 아무도 읽지 못한다.
- **게임 상태(토큰, 카드 위치, 현재 단계, 투표):** 클라이언트가 테이블에 직접 쓰지 못하게 막고, `security definer` DB 함수로만 바꾼다. 함수 안에서 호출한 사람이 그 방 참가자인지, 지금 그 행동이 가능한 단계인지 검사한다.
- **본인 데이터 단순 수정(닉네임, 인물 노트):** `auth.uid()`가 본인인 행만 `update` 가능하게 한다.
- 시나리오 원본 파일(진상, 인물 설정서, 카드 내용)은 클라이언트 컴포넌트에서 import하지 않는다. 브라우저 코드에 그대로 실린다. 서버에서만 읽거나 DB에 넣고 RLS로 막는다.
- secret 키(service_role)는 RLS를 무시한다. `NEXT_PUBLIC_`을 붙이지 않고, 서버(Server Action, Route Handler)에서만 쓴다.
- RLS가 바뀐 PR은 "누가 무엇을 읽고 쓸 수 있는지"를 PR의 DB 변경 섹션에 적는다.
