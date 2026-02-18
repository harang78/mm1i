# Neighborhood Lift MVP

Next.js(App Router, TypeScript) + Firebase(Web SDK modular) 기반 동네 운동 기록 & 3대 중량 랭킹 커뮤니티 MVP입니다.

## Stack

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS v4
- Firebase Web SDK (Auth, Firestore, Storage)

## Features

- 이메일/비밀번호 로그인/회원가입
- 프로필 관리: `nickname`, `gender(optional)`, `region`, `createdAt`
- 운동 기록 업로드: `exerciseType`, `weight`, `comment`, `video(mp4 optional)`, `createdAt`, `region`, `userId`
- 지역 피드: 내 `region` 기준 최신 기록 목록
- 좋아요 토글 + 댓글 작성/조회
- 지역 랭킹
- 종목별 Top N: Bench / Squat / Dead
- 3대 합 Top N (`maxBench + maxSquat + maxDead`)
- Firestore/Storage 보안 규칙 포함

## Firestore Collections

- `users/{uid}`
- `records/{recordId}`
- `comments/{commentId}`
- `likes/{recordId_uid}`

## Local Run

1. 의존성 설치

```bash
npm install
```

2. 환경변수 준비

```bash
cp .env.local.example .env.local
```

`.env.local`에 Firebase Web App 설정값을 채워주세요.

3. 개발 서버 실행

```bash
npm run dev
```

브라우저: `http://localhost:3000`

## Seed (Optional)

`SEED_EMAIL`, `SEED_PASSWORD`를 `.env.local`에 입력한 뒤 실행:

```bash
npm run seed
```

- 해당 계정으로 로그인하여 `users` 문서를 보정하고
- 샘플 `records` 데이터를 생성합니다.

## Security Rules

- Firestore rules: `firestore.rules`
- Storage rules: `storage.rules`
- Firestore indexes: `firestore.indexes.json`

Firebase CLI 사용 시:

```bash
firebase deploy --only firestore:rules,firestore:indexes,storage
```

## Notes

- 영상은 mp4만 허용, 최대 20MB 제한
- Storage 경로: `records/{region}/{uid}/{filename}`
- 랭킹은 `users` 문서의 `maxBench`, `maxSquat`, `maxDead`, `total3` 필드 기반으로 조회
