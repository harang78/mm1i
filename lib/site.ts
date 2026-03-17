export const siteConfig = {
  name: "RoomAI",
  title: "RoomAI | 빈 방 사진을 AI 홈스테이징 이미지로",
  description:
    "빈 방 사진 한 장만 올리면 RoomAI가 매물에 바로 쓸 수 있는 AI 홈스테이징 시안을 빠르게 만들어줍니다.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? process.env.SITE_URL ?? "http://localhost:3000",
  ogImage: "/og/roomai-og.webp",
} as const;
