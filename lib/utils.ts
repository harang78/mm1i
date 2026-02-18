import type { Timestamp } from "firebase/firestore";
import { CommentItem, ExerciseType, RecordItem, UserProfile } from "@/lib/types";

type LiftRankingField = "maxBench" | "maxSquat" | "maxDead";

const numberOrZero = (value: unknown): number =>
  typeof value === "number" && Number.isFinite(value) ? value : 0;

export const rankingFieldByExercise: Record<Exclude<ExerciseType, "other">, LiftRankingField> = {
  bench: "maxBench",
  squat: "maxSquat",
  dead: "maxDead",
};

export const formatTimestamp = (value?: Timestamp): string => {
  if (!value) return "방금 전";
  return value.toDate().toLocaleString("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const sanitizeFileName = (name: string): string =>
  name.replace(/[^a-zA-Z0-9._-]/g, "-").replace(/-+/g, "-").slice(0, 80);

export const toUserProfile = (uid: string, data: Record<string, unknown>): UserProfile => ({
  uid,
  email: String(data.email ?? ""),
  nickname: String(data.nickname ?? ""),
  gender:
    data.gender === "male" || data.gender === "female" || data.gender === "other"
      ? data.gender
      : undefined,
  region: String(data.region ?? ""),
  createdAt: data.createdAt as Timestamp | undefined,
  updatedAt: data.updatedAt as Timestamp | undefined,
  maxBench: numberOrZero(data.maxBench),
  maxSquat: numberOrZero(data.maxSquat),
  maxDead: numberOrZero(data.maxDead),
  total3: numberOrZero(data.total3),
});

export const toRecordItem = (id: string, data: Record<string, unknown>): RecordItem => ({
  id,
  userId: String(data.userId ?? ""),
  nickname: String(data.nickname ?? "익명"),
  region: String(data.region ?? ""),
  exerciseType: (data.exerciseType as ExerciseType) ?? "other",
  weight: numberOrZero(data.weight),
  comment: String(data.comment ?? ""),
  videoUrl: typeof data.videoUrl === "string" ? data.videoUrl : undefined,
  videoPath: typeof data.videoPath === "string" ? data.videoPath : undefined,
  likesCount: numberOrZero(data.likesCount),
  commentsCount: numberOrZero(data.commentsCount),
  createdAt: data.createdAt as Timestamp | undefined,
});

export const toCommentItem = (id: string, data: Record<string, unknown>): CommentItem => ({
  id,
  recordId: String(data.recordId ?? ""),
  userId: String(data.userId ?? ""),
  nickname: String(data.nickname ?? "익명"),
  region: String(data.region ?? ""),
  text: String(data.text ?? ""),
  createdAt: data.createdAt as Timestamp | undefined,
});
