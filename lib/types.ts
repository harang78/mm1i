import { Timestamp } from "firebase/firestore";

export type ExerciseType = "bench" | "squat" | "dead" | "other";
export type Gender = "male" | "female" | "other" | "";

export const EXERCISE_TYPES: ExerciseType[] = ["bench", "squat", "dead", "other"];

export interface UserProfile {
  uid: string;
  email: string;
  nickname: string;
  gender?: Exclude<Gender, "">;
  region: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  maxBench: number;
  maxSquat: number;
  maxDead: number;
  total3: number;
}

export interface RecordItem {
  id: string;
  userId: string;
  nickname: string;
  region: string;
  exerciseType: ExerciseType;
  weight: number;
  comment: string;
  videoUrl?: string;
  videoPath?: string;
  likesCount: number;
  commentsCount: number;
  createdAt?: Timestamp;
}

export interface CommentItem {
  id: string;
  recordId: string;
  userId: string;
  nickname: string;
  region: string;
  text: string;
  createdAt?: Timestamp;
}
