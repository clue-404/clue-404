# 프로젝트 규칙

## 컴포넌트 폴더 구조

- `components/common/`: 여러 페이지에서 같이 쓰는 공통 컴포넌트(Button, TextField, Badge, Card 등). `@/components/common`에서 import한다.
- `components/layout/`: Header, Footer처럼 페이지 틀을 이루는 컴포넌트.
- `components/<페이지 이름>/`: 그 페이지에서만 쓰는 컴포넌트. 폴더 이름은 `app/` 아래 라우트 폴더 이름과 같게 한다.
  - 루트 페이지(`app/page.tsx`) → `components/home/`
  - `app/rooms/[code]/page.tsx` → `components/rooms/`
- 페이지 코드는 기본적으로 `page.tsx` 안에 직접 쓴다. 페이지 전체를 컴포넌트 하나로 감싸서 빼지 않고, 페이지 안에서 쓰이는 조각(카드, 목록 행 등)만 `components/<페이지 이름>/`으로 뺀다.
- `app/` 안에는 라우트 파일(page, layout, loading 등)만 두고, `_components` 폴더는 만들지 않는다.
- 파일 이름은 kebab-case(`text-field.tsx`)로 쓴다.
