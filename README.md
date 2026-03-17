# Landing Starter

Next.js(App Router, TypeScript, Tailwind v4) 기반 랜딩페이지 시작 템플릿입니다.

## 포함 구조

- 단일 랜딩페이지(`app/page.tsx`)
- 섹션형 기본 흐름: Hero / Problem / Features / Workflow / CTA
- 반응형 레이아웃(모바일/데스크톱)
- 배경 그래디언트 + 로드 애니메이션 기본 적용

## 로컬 실행

```bash
npm install
npm run dev
```

브라우저: `http://localhost:3000`

## 베타 신청 저장

- 랜딩 폼은 `/api/beta-signups`로 제출됩니다.
- 기본 저장 경로는 `/.data/beta-signups.json`입니다.
- 다른 경로를 쓰려면 `BETA_SIGNUP_STORAGE_PATH` 환경변수를 설정하면 됩니다.
- 동일한 이메일은 중복 저장하지 않습니다.

## 커스터마이징 포인트

1. 카피 수정: `app/page.tsx`
2. 색상/타이포/간격: `app/globals.css`
3. 메타데이터: `app/layout.tsx`

## 현재 목적

기존 기능성 MVP(인증/DB/업로드/랭킹)를 제거하고, 랜딩페이지 제작에 집중된 기본 틀로 재구성한 상태입니다.