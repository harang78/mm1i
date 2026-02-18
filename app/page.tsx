"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  where,
} from "firebase/firestore";
import { AuthGuard } from "@/components/auth-guard";
import { useAuth } from "@/lib/auth-context";
import { db } from "@/lib/firebase";
import { CommentItem, RecordItem } from "@/lib/types";
import { formatTimestamp, toCommentItem, toRecordItem } from "@/lib/utils";

const exerciseName: Record<RecordItem["exerciseType"], string> = {
  bench: "Bench Press",
  squat: "Squat",
  dead: "Deadlift",
  other: "Other",
};

export default function FeedPage() {
  return (
    <AuthGuard requireProfile>
      <FeedSection />
    </AuthGuard>
  );
}

function FeedSection() {
  const { user, profile } = useAuth();

  const [records, setRecords] = useState<RecordItem[]>([]);
  const [likedByMe, setLikedByMe] = useState<Record<string, boolean>>({});
  const [commentsByRecord, setCommentsByRecord] = useState<Record<string, CommentItem[]>>({});
  const [commentInput, setCommentInput] = useState<Record<string, string>>({});
  const [openCommentRecordId, setOpenCommentRecordId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadFeed = useCallback(async () => {
    if (!user || !profile) return;

    setLoading(true);
    setError("");

    try {
      const feedQuery = query(
        collection(db, "records"),
        where("region", "==", profile.region),
        orderBy("createdAt", "desc"),
        limit(30),
      );

      const snapshot = await getDocs(feedQuery);
      const nextRecords = snapshot.docs.map((item) =>
        toRecordItem(item.id, item.data() as Record<string, unknown>),
      );

      const likeSnapshot = await getDocs(
        query(
          collection(db, "likes"),
          where("userId", "==", user.uid),
          where("region", "==", profile.region),
          limit(200),
        ),
      );
      const likedRecordIds = new Set(
        likeSnapshot.docs.map((item) => String(item.data().recordId ?? "")),
      );

      const nextLikeMap: Record<string, boolean> = {};
      nextRecords.forEach((record) => {
        nextLikeMap[record.id] = likedRecordIds.has(record.id);
      });

      setRecords(nextRecords);
      setLikedByMe(nextLikeMap);
    } catch (err) {
      const message = err instanceof Error ? err.message : "피드 로딩에 실패했습니다.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [profile, user]);

  useEffect(() => {
    void loadFeed();
  }, [loadFeed]);

  const toggleLike = async (recordId: string) => {
    if (!user || !profile) return;

    const recordRef = doc(db, "records", recordId);
    const likeRef = doc(db, "likes", `${recordId}_${user.uid}`);

    try {
      await runTransaction(db, async (transaction) => {
        const [recordSnapshot, likeSnapshot] = await Promise.all([
          transaction.get(recordRef),
          transaction.get(likeRef),
        ]);

        if (!recordSnapshot.exists()) {
          throw new Error("기록을 찾을 수 없습니다.");
        }

        const currentLikes = Number(recordSnapshot.data().likesCount ?? 0);

        if (likeSnapshot.exists()) {
          transaction.delete(likeRef);
          transaction.update(recordRef, { likesCount: Math.max(0, currentLikes - 1) });
        } else {
          transaction.set(likeRef, {
            recordId,
            userId: user.uid,
            region: profile.region,
            createdAt: serverTimestamp(),
          });
          transaction.update(recordRef, { likesCount: currentLikes + 1 });
        }
      });

      setLikedByMe((prev) => {
        const nextLiked = !prev[recordId];
        setRecords((prevRecords) =>
          prevRecords.map((record) =>
            record.id === recordId
              ? {
                  ...record,
                  likesCount: nextLiked
                    ? record.likesCount + 1
                    : Math.max(0, record.likesCount - 1),
                }
              : record,
          ),
        );
        return { ...prev, [recordId]: nextLiked };
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "좋아요 처리에 실패했습니다.";
      setError(message);
    }
  };

  const loadComments = async (recordId: string) => {
    const commentsQuery = query(
      collection(db, "comments"),
      where("recordId", "==", recordId),
      orderBy("createdAt", "asc"),
      limit(50),
    );

    const snapshot = await getDocs(commentsQuery);
    setCommentsByRecord((prev) => ({
      ...prev,
      [recordId]: snapshot.docs.map((item) =>
        toCommentItem(item.id, item.data() as Record<string, unknown>),
      ),
    }));
  };

  const openComments = async (recordId: string) => {
    if (openCommentRecordId === recordId) {
      setOpenCommentRecordId(null);
      return;
    }
    try {
      setOpenCommentRecordId(recordId);
      await loadComments(recordId);
    } catch (err) {
      const message = err instanceof Error ? err.message : "댓글 조회에 실패했습니다.";
      setError(message);
    }
  };

  const createComment = async (event: FormEvent<HTMLFormElement>, recordId: string) => {
    event.preventDefault();
    if (!user || !profile) return;

    const text = (commentInput[recordId] ?? "").trim();
    if (!text) return;

    const recordRef = doc(db, "records", recordId);
    const commentRef = doc(collection(db, "comments"));

    try {
      await runTransaction(db, async (transaction) => {
        const recordSnapshot = await transaction.get(recordRef);
        if (!recordSnapshot.exists()) {
          throw new Error("기록을 찾을 수 없습니다.");
        }

        const currentCount = Number(recordSnapshot.data().commentsCount ?? 0);
        transaction.update(recordRef, { commentsCount: currentCount + 1 });
        transaction.set(commentRef, {
          recordId,
          userId: user.uid,
          nickname: profile.nickname,
          region: profile.region,
          text,
          createdAt: serverTimestamp(),
        });
      });

      setCommentInput((prev) => ({ ...prev, [recordId]: "" }));
      setRecords((prev) =>
        prev.map((record) =>
          record.id === recordId
            ? { ...record, commentsCount: record.commentsCount + 1 }
            : record,
        ),
      );
      await loadComments(recordId);
    } catch (err) {
      const message = err instanceof Error ? err.message : "댓글 등록에 실패했습니다.";
      setError(message);
    }
  };

  if (loading) {
    return <p className="text-sm text-slate-600">피드를 불러오는 중입니다...</p>;
  }

  return (
    <section className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-xl font-bold">{profile?.region} 최신 기록</h2>
        <p className="mt-1 text-sm text-slate-600">
          같은 동네 유저의 최신 운동 기록을 확인하고 응원해보세요.
        </p>
      </div>

      {error && <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}

      {records.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-600">
          아직 업로드된 기록이 없습니다. 첫 기록을 올려보세요.
        </p>
      ) : (
        records.map((record) => (
          <article
            key={record.id}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-sm text-slate-500">{formatTimestamp(record.createdAt)}</p>
                <h3 className="text-lg font-semibold text-slate-900">{record.nickname}</h3>
              </div>
              <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
                {exerciseName[record.exerciseType]} · {record.weight}kg
              </span>
            </div>

            <p className="mt-3 whitespace-pre-wrap text-sm text-slate-700">{record.comment}</p>

            {record.videoUrl && (
              <video
                className="mt-4 w-full rounded-xl border border-slate-200 bg-black"
                src={record.videoUrl}
                controls
                preload="metadata"
              />
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void toggleLike(record.id)}
                className={`rounded-full px-3 py-1.5 text-sm ${
                  likedByMe[record.id]
                    ? "bg-rose-600 text-white"
                    : "bg-slate-200 text-slate-700 hover:bg-slate-300"
                }`}
              >
                좋아요 {record.likesCount}
              </button>

              <button
                type="button"
                onClick={() => void openComments(record.id)}
                className="rounded-full bg-slate-200 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-300"
              >
                댓글 {record.commentsCount}
              </button>
            </div>

            {openCommentRecordId === record.id && (
              <div className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <form
                  className="flex gap-2"
                  onSubmit={(event) => void createComment(event, record.id)}
                >
                  <input
                    type="text"
                    value={commentInput[record.id] ?? ""}
                    onChange={(event) =>
                      setCommentInput((prev) => ({
                        ...prev,
                        [record.id]: event.target.value,
                      }))
                    }
                    className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-emerald-300 focus:ring"
                    placeholder="댓글을 입력하세요"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    등록
                  </button>
                </form>

                <div className="space-y-2">
                  {(commentsByRecord[record.id] ?? []).map((comment) => (
                    <div key={comment.id} className="rounded-lg bg-white p-3 text-sm">
                      <p className="font-medium text-slate-800">{comment.nickname}</p>
                      <p className="mt-1 whitespace-pre-wrap text-slate-700">{comment.text}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {formatTimestamp(comment.createdAt)}
                      </p>
                    </div>
                  ))}

                  {(commentsByRecord[record.id] ?? []).length === 0 && (
                    <p className="text-xs text-slate-500">아직 댓글이 없습니다.</p>
                  )}
                </div>
              </div>
            )}
          </article>
        ))
      )}
    </section>
  );
}
