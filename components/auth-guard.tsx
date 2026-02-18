"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

interface AuthGuardProps {
  children: React.ReactNode;
  requireProfile?: boolean;
}

export function AuthGuard({ children, requireProfile = false }: AuthGuardProps) {
  const router = useRouter();
  const { user, profile, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/auth");
      return;
    }
    if (requireProfile && !profile) {
      router.replace("/profile");
    }
  }, [loading, profile, requireProfile, router, user]);

  if (loading) {
    return <p className="p-6 text-sm text-slate-600">인증 상태를 확인하는 중입니다...</p>;
  }

  if (!user || (requireProfile && !profile)) {
    return <p className="p-6 text-sm text-slate-600">이동 중입니다...</p>;
  }

  return <>{children}</>;
}
