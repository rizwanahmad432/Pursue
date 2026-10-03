"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { getCurrentStudent } from "@/lib/api-client";

function CallbackHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setTokens = useAuthStore((s) => s.setTokens);
  const setUser = useAuthStore((s) => s.setUser);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const accessToken = searchParams.get("accessToken");
    const refreshToken = searchParams.get("refreshToken");

    if (!accessToken || !refreshToken) {
      setError("OAuth authentication failed. No tokens received.");
      return;
    }

    setTokens({ accessToken, refreshToken });

    getCurrentStudent()
      .then((user) => {
        setUser(user);
        router.replace("/dashboard");
      })
      .catch(() => {
        router.replace("/dashboard");
      });
  }, [searchParams, setTokens, setUser, router]);

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0d0f17] px-4 text-white">
        <div className="max-w-md rounded-2xl border border-white/10 bg-white/[0.04] p-8 text-center backdrop-blur-xl">
          <p className="mb-4 text-sm text-red-400">{error}</p>
          <a
            href="/login"
            className="inline-block rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            Back to login
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0d0f17] text-white">
      <Loader2 size={36} className="mb-4 animate-spin text-indigo-400" />
      <p className="text-sm font-medium text-white/70">Completing Google Sign In…</p>
    </div>
  );
}

export default function OAuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#0d0f17] text-white">
          <Loader2 size={36} className="mb-4 animate-spin text-indigo-400" />
          <p className="text-sm font-medium text-white/70">Loading…</p>
        </div>
      }
    >
      <CallbackHandler />
    </Suspense>
  );
}
