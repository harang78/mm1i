"use client";

import { FormEvent, useState } from "react";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { collection, doc, runTransaction, serverTimestamp } from "firebase/firestore";
import { AuthGuard } from "@/components/auth-guard";
import { useAuth } from "@/lib/auth-context";
import { db, storage } from "@/lib/firebase";
import { EXERCISE_TYPES, ExerciseType } from "@/lib/types";
import { rankingFieldByExercise, sanitizeFileName, toUserProfile } from "@/lib/utils";

const MAX_VIDEO_SIZE = 20 * 1024 * 1024;

export default function UploadPage() {
  return (
    <AuthGuard requireProfile>
      <UploadForm />
    </AuthGuard>
  );
}

function UploadForm() {
  const { user, profile, refreshProfile } = useAuth();

  const [exerciseType, setExerciseType] = useState<ExerciseType>("bench");
  const [weight, setWeight] = useState("");
  const [comment, setComment] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!user || !profile) {
      setError("로그인 및 프로필 설정이 필요합니다.");
      return;
    }

    const parsedWeight = Number(weight);
    if (!Number.isFinite(parsedWeight) || parsedWeight <= 0) {
      setError("중량은 0보다 큰 숫자여야 합니다.");
      return;
    }

    if (!comment.trim()) {
      setError("코멘트를 입력해주세요.");
      return;
    }

    if (videoFile) {
      if (videoFile.type !== "video/mp4") {
        setError("영상은 mp4 파일만 업로드 가능합니다.");
        return;
      }
      if (videoFile.size > MAX_VIDEO_SIZE) {
        setError("영상 용량은 20MB 이하만 업로드 가능합니다.");
        return;
      }
    }

    try {
      setSubmitting(true);

      let videoUrl: string | undefined;
      let videoPath: string | undefined;

      if (videoFile) {
        const safeName = sanitizeFileName(videoFile.name || "record.mp4");
        const path = `records/${profile.region}/${user.uid}/${Date.now()}-${safeName}`;
        const storageRef = ref(storage, path);

        await uploadBytes(storageRef, videoFile, { contentType: "video/mp4" });
        videoUrl = await getDownloadURL(storageRef);
        videoPath = path;
      }

      const recordRef = doc(collection(db, "records"));
      const userRef = doc(db, "users", user.uid);

      await runTransaction(db, async (transaction) => {
        const userSnapshot = await transaction.get(userRef);
        if (!userSnapshot.exists()) {
          throw new Error("프로필이 존재하지 않습니다. 프로필을 먼저 저장해주세요.");
        }

        const userData = toUserProfile(user.uid, userSnapshot.data() as Record<string, unknown>);

        transaction.set(recordRef, {
          userId: user.uid,
          nickname: userData.nickname,
          region: userData.region,
          exerciseType,
          weight: parsedWeight,
          comment: comment.trim(),
          videoUrl: videoUrl ?? null,
          videoPath: videoPath ?? null,
          likesCount: 0,
          commentsCount: 0,
          createdAt: serverTimestamp(),
        });

        const isMainLift =
          exerciseType === "bench" || exerciseType === "squat" || exerciseType === "dead";

        if (isMainLift) {
          const rankingField = rankingFieldByExercise[exerciseType];
          const prevBench = userData.maxBench;
          const prevSquat = userData.maxSquat;
          const prevDead = userData.maxDead;

          const nextBench =
            exerciseType === "bench" ? Math.max(prevBench, parsedWeight) : prevBench;
          const nextSquat =
            exerciseType === "squat" ? Math.max(prevSquat, parsedWeight) : prevSquat;
          const nextDead = exerciseType === "dead" ? Math.max(prevDead, parsedWeight) : prevDead;

          const nextValue =
            exerciseType === "bench"
              ? nextBench
              : exerciseType === "squat"
                ? nextSquat
                : nextDead;

          if (nextValue > userData[rankingField]) {
            transaction.update(userRef, {
              [rankingField]: nextValue,
              total3: nextBench + nextSquat + nextDead,
              updatedAt: serverTimestamp(),
            });
          }
        }
      });

      await refreshProfile();
      setWeight("");
      setComment("");
      setVideoFile(null);
      setMessage("기록이 업로드되었습니다.");
    } catch (err) {
      const message = err instanceof Error ? err.message : "기록 업로드에 실패했습니다.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
      <h2 className="text-2xl font-bold text-slate-900">운동 기록 업로드</h2>
      <p className="mt-1 text-sm text-slate-600">
        중량 기록과 코멘트를 올리고 동네 랭킹에 반영하세요.
      </p>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <label className="block text-sm font-medium text-slate-700">
          운동 종류
          <select
            value={exerciseType}
            onChange={(event) => setExerciseType(event.target.value as ExerciseType)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none ring-emerald-300 focus:ring"
          >
            {EXERCISE_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium text-slate-700">
          중량(kg)
          <input
            type="number"
            min="0"
            step="0.5"
            value={weight}
            onChange={(event) => setWeight(event.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none ring-emerald-300 focus:ring"
            placeholder="예: 120"
            required
          />
        </label>

        <label className="block text-sm font-medium text-slate-700">
          코멘트
          <textarea
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            className="mt-1 min-h-28 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none ring-emerald-300 focus:ring"
            placeholder="오늘 컨디션, 시도 횟수 등"
            required
          />
        </label>

        <label className="block text-sm font-medium text-slate-700">
          영상(mp4, 선택)
          <input
            type="file"
            accept="video/mp4"
            onChange={(event) => setVideoFile(event.target.files?.[0] ?? null)}
            className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </label>

        {error && (
          <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>
        )}
        {message && (
          <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-300"
        >
          {submitting ? "업로드 중..." : "기록 업로드"}
        </button>
      </form>
    </section>
  );
}
