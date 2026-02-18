"use client";

import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  where,
} from "firebase/firestore";
import { AuthGuard } from "@/components/auth-guard";
import { useAuth } from "@/lib/auth-context";
import { db } from "@/lib/firebase";
import { toUserProfile } from "@/lib/utils";

interface RankingRow {
  uid: string;
  nickname: string;
  value: number;
}

interface RankingState {
  bench: RankingRow[];
  squat: RankingRow[];
  dead: RankingRow[];
  total3: RankingRow[];
}

const emptyRankingState: RankingState = {
  bench: [],
  squat: [],
  dead: [],
  total3: [],
};

const topNOptions = [5, 10, 20];

export default function RankingsPage() {
  return (
    <AuthGuard requireProfile>
      <RankingsSection />
    </AuthGuard>
  );
}

function RankingsSection() {
  const { profile } = useAuth();
  const [topN, setTopN] = useState(10);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [rankings, setRankings] = useState<RankingState>(emptyRankingState);

  useEffect(() => {
    const fetchRankings = async () => {
      if (!profile) return;
      setLoading(true);
      setError("");

      try {
        const rankingQueries = [
          {
            key: "bench" as const,
            field: "maxBench",
          },
          {
            key: "squat" as const,
            field: "maxSquat",
          },
          {
            key: "dead" as const,
            field: "maxDead",
          },
          {
            key: "total3" as const,
            field: "total3",
          },
        ];

        const snapshots = await Promise.all(
          rankingQueries.map((entry) =>
            getDocs(
              query(
                collection(db, "users"),
                where("region", "==", profile.region),
                orderBy(entry.field, "desc"),
                limit(topN),
              ),
            ),
          ),
        );

        const nextRankings: RankingState = { ...emptyRankingState };

        snapshots.forEach((snapshot, index) => {
          const key = rankingQueries[index].key;
          const field = rankingQueries[index].field as
            | "maxBench"
            | "maxSquat"
            | "maxDead"
            | "total3";

          nextRankings[key] = snapshot.docs
            .map((item) => toUserProfile(item.id, item.data() as Record<string, unknown>))
            .map((user) => ({
              uid: user.uid,
              nickname: user.nickname,
              value: user[field],
            }))
            .filter((item) => item.value > 0)
            .slice(0, topN);
        });

        setRankings(nextRankings);
      } catch (err) {
        const message = err instanceof Error ? err.message : "랭킹 조회에 실패했습니다.";
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    void fetchRankings();
  }, [profile, topN]);

  return (
    <section className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900">{profile?.region} 랭킹</h2>
        <p className="mt-1 text-sm text-slate-600">
          유저별 최고 기록 기준으로 동네 랭킹을 집계합니다.
        </p>

        <label className="mt-4 inline-flex items-center gap-2 text-sm">
          Top N
          <select
            value={topN}
            onChange={(event) => setTopN(Number(event.target.value))}
            className="rounded-lg border border-slate-300 px-2 py-1"
          >
            {topNOptions.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}

      {loading ? (
        <p className="text-sm text-slate-600">랭킹을 불러오는 중입니다...</p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <RankingCard title="Bench Press" rows={rankings.bench} unit="kg" />
          <RankingCard title="Squat" rows={rankings.squat} unit="kg" />
          <RankingCard title="Deadlift" rows={rankings.dead} unit="kg" />
          <RankingCard title="Total (3대 합)" rows={rankings.total3} unit="kg" />
        </div>
      )}
    </section>
  );
}

function RankingCard({
  title,
  rows,
  unit,
}: {
  title: string;
  rows: RankingRow[];
  unit: string;
}) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <h3 className="text-lg font-semibold text-slate-900">{title}</h3>

      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">아직 랭킹 데이터가 없습니다.</p>
      ) : (
        <ol className="mt-3 space-y-2">
          {rows.map((row, index) => (
            <li
              key={row.uid}
              className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm"
            >
              <span>
                {index + 1}. {row.nickname}
              </span>
              <strong>
                {row.value} {unit}
              </strong>
            </li>
          ))}
        </ol>
      )}
    </article>
  );
}
