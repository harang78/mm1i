"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/lib/auth-context";

const links = [
  { href: "/", label: "피드" },
  { href: "/upload", label: "기록 업로드" },
  { href: "/rankings", label: "랭킹" },
  { href: "/profile", label: "프로필" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile } = useAuth();

  const handleSignOut = async () => {
    await signOut(auth);
    router.replace("/auth");
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 md:px-6">
          <div>
            <h1 className="text-lg font-semibold">동네 리프팅 커뮤니티</h1>
            <p className="text-xs text-slate-500">
              {user ? `${profile?.region ?? "프로필 설정 필요"} 기준` : "로그인 필요"}
            </p>
          </div>

          <nav className="flex flex-wrap items-center gap-2 text-sm">
            {links.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-full px-3 py-1.5 transition ${
                    active
                      ? "bg-slate-900 text-white"
                      : "bg-slate-200 text-slate-700 hover:bg-slate-300"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            {!user ? (
              <Link
                href="/auth"
                className="rounded-full bg-emerald-600 px-3 py-1.5 text-white hover:bg-emerald-700"
              >
                로그인
              </Link>
            ) : (
              <button
                type="button"
                onClick={handleSignOut}
                className="rounded-full bg-rose-600 px-3 py-1.5 text-white hover:bg-rose-700"
              >
                로그아웃
              </button>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-6 md:px-6">{children}</main>
    </div>
  );
}
