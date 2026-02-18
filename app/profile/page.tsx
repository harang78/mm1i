"use client";

import { FormEvent, useEffect, useState } from "react";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { AuthGuard } from "@/components/auth-guard";
import { useAuth } from "@/lib/auth-context";
import { db } from "@/lib/firebase";
import { Gender } from "@/lib/types";

const genderOptions: { label: string; value: Gender }[] = [
  { label: "선택 안 함", value: "" },
  { label: "남성", value: "male" },
  { label: "여성", value: "female" },
  { label: "기타", value: "other" },
];

export default function ProfilePage() {
  return (
    <AuthGuard>
      <ProfileForm />
    </AuthGuard>
  );
}

function ProfileForm() {
  const { user, profile, refreshProfile } = useAuth();
  const [nickname, setNickname] = useState("");
  const [region, setRegion] = useState("");
  const [gender, setGender] = useState<Gender>("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!profile) return;
    setNickname(profile.nickname);
    setRegion(profile.region);
    setGender(profile.gender ?? "");
  }, [profile]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!user) {
      setError("로그인이 필요합니다.");
      return;
    }

    if (!nickname.trim() || !region.trim()) {
      setError("닉네임과 동네를 입력해주세요.");
      return;
    }

    try {
      setSaving(true);
      await setDoc(
        doc(db, "users", user.uid),
        {
          email: user.email ?? "",
          nickname: nickname.trim(),
          gender: gender || null,
          region: region.trim(),
          createdAt: profile?.createdAt ?? serverTimestamp(),
          updatedAt: serverTimestamp(),
          maxBench: profile?.maxBench ?? 0,
          maxSquat: profile?.maxSquat ?? 0,
          maxDead: profile?.maxDead ?? 0,
          total3: profile?.total3 ?? 0,
        },
        { merge: true },
      );

      await refreshProfile();
      setMessage("프로필이 저장되었습니다.");
    } catch (err) {
      const message = err instanceof Error ? err.message : "프로필 저장에 실패했습니다.";
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
      <h2 className="text-2xl font-bold text-slate-900">프로필 설정</h2>
      <p className="mt-1 text-sm text-slate-600">
        동네를 기준으로 피드와 랭킹이 구성됩니다.
      </p>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <label className="block text-sm font-medium text-slate-700">
          닉네임
          <input
            type="text"
            value={nickname}
            onChange={(event) => setNickname(event.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none ring-emerald-300 focus:ring"
            placeholder="예: 홍길동"
            required
          />
        </label>

        <label className="block text-sm font-medium text-slate-700">
          동네
          <input
            type="text"
            value={region}
            onChange={(event) => setRegion(event.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none ring-emerald-300 focus:ring"
            placeholder="예: 부산 해운대구"
            required
          />
        </label>

        <label className="block text-sm font-medium text-slate-700">
          성별(선택)
          <select
            value={gender}
            onChange={(event) => setGender(event.target.value as Gender)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none ring-emerald-300 focus:ring"
          >
            {genderOptions.map((option) => (
              <option key={option.value || "none"} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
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
          disabled={saving}
          className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {saving ? "저장 중..." : "프로필 저장"}
        </button>
      </form>
    </section>
  );
}
