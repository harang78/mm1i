"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { useAuth } from "@/lib/auth-context";
import { Gender } from "@/lib/types";

const genderOptions: { label: string; value: Gender }[] = [
  { label: "선택 안 함", value: "" },
  { label: "남성", value: "male" },
  { label: "여성", value: "female" },
  { label: "기타", value: "other" },
];

export default function AuthPage() {
  const router = useRouter();
  const { user, profile, loading, refreshProfile } = useAuth();

  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nickname, setNickname] = useState("");
  const [region, setRegion] = useState("");
  const [gender, setGender] = useState<Gender>("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (user && profile) {
      router.replace("/");
      return;
    }
    if (user && !profile) {
      router.replace("/profile");
    }
  }, [loading, profile, router, user]);

  const isSignup = mode === "signup";

  const submitLabel = useMemo(() => {
    if (submitting) return "처리 중...";
    return isSignup ? "회원가입" : "로그인";
  }, [isSignup, submitting]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!email || !password) {
      setError("이메일과 비밀번호를 입력해주세요.");
      return;
    }

    if (isSignup) {
      if (!nickname.trim() || !region.trim()) {
        setError("회원가입 시 닉네임과 동네를 입력해야 합니다.");
        return;
      }
      if (password.length < 6) {
        setError("비밀번호는 6자 이상이어야 합니다.");
        return;
      }
    }

    try {
      setSubmitting(true);

      if (isSignup) {
        const credential = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password,
        );

        await setDoc(doc(db, "users", credential.user.uid), {
          email: credential.user.email,
          nickname: nickname.trim(),
          gender: gender || null,
          region: region.trim(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          maxBench: 0,
          maxSquat: 0,
          maxDead: 0,
          total3: 0,
        });
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }

      await refreshProfile();
      router.replace("/");
    } catch (err) {
      const message = err instanceof Error ? err.message : "인증에 실패했습니다.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || (user && profile)) {
    return <p className="text-sm text-slate-600">인증 정보를 확인 중입니다...</p>;
  }

  return (
    <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
      <h2 className="text-2xl font-bold text-slate-900">
        {isSignup ? "회원가입" : "로그인"}
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        이메일/비밀번호로 인증하고 동네 운동 기록을 공유하세요.
      </p>

      <div className="mt-4 flex gap-2">
        <button
          type="button"
          className={`rounded-full px-4 py-1.5 text-sm ${
            mode === "login"
              ? "bg-slate-900 text-white"
              : "bg-slate-200 text-slate-700 hover:bg-slate-300"
          }`}
          onClick={() => setMode("login")}
        >
          로그인
        </button>
        <button
          type="button"
          className={`rounded-full px-4 py-1.5 text-sm ${
            mode === "signup"
              ? "bg-slate-900 text-white"
              : "bg-slate-200 text-slate-700 hover:bg-slate-300"
          }`}
          onClick={() => setMode("signup")}
        >
          회원가입
        </button>
      </div>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <label className="block text-sm font-medium text-slate-700">
          이메일
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none ring-emerald-300 focus:ring"
            placeholder="you@example.com"
            required
          />
        </label>

        <label className="block text-sm font-medium text-slate-700">
          비밀번호
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none ring-emerald-300 focus:ring"
            placeholder="6자 이상"
            required
          />
        </label>

        {isSignup && (
          <>
            <label className="block text-sm font-medium text-slate-700">
              닉네임
              <input
                type="text"
                value={nickname}
                onChange={(event) => setNickname(event.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none ring-emerald-300 focus:ring"
                placeholder="예: 철수"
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
                placeholder="예: 서울 마포구"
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
          </>
        )}

        {error && (
          <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-300"
        >
          {submitLabel}
        </button>
      </form>
    </section>
  );
}
