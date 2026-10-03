"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Loader2, MailCheck, RotateCcw } from "lucide-react";
import { useVerifyOtp, useResendOtp, getAuthError } from "@/hooks/use-auth";
import { AuthCenteredLayout } from "@/components/auth-centered-layout";

function VerifyOtpContent() {
  const searchParams = useSearchParams();
  const emailParam = searchParams.get("email") || "";

  const [email, setEmail] = useState(emailParam);
  const [otp, setOtp] = useState("");
  const [resendSuccess, setResendSuccess] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(60);

  const verifyMutation = useVerifyOtp();
  const resendMutation = useResendOtp();

  // Handle countdown timer
  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || otp.length !== 6) return;

    verifyMutation.mutate({ email, otp });
  };

  const handleResend = () => {
    if (!email || cooldown > 0 || resendMutation.isPending) return;

    resendMutation.mutate(
      { email },
      {
        onSuccess: (data) => {
          setResendSuccess(data.message || "New OTP sent to your email!");
          setCooldown(60);
          setTimeout(() => setResendSuccess(null), 5000);
        },
      }
    );
  };

  return (
    <AuthCenteredLayout>
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
          <MailCheck size={28} />
        </div>
        <h1 className="text-2xl font-bold text-white">Check your email</h1>
        <p className="mt-2 text-sm text-white/60">
          We sent a 6-digit verification code to
        </p>
        <p className="mt-1 font-semibold text-indigo-300 break-all text-sm">
          {email || "your email address"}
        </p>
      </div>

      {/* Error / Success alert */}
      {verifyMutation.error && (
        <div className="mb-5 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {getAuthError(verifyMutation.error)}
        </div>
      )}

      {resendMutation.error && (
        <div className="mb-5 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {getAuthError(resendMutation.error)}
        </div>
      )}

      {resendSuccess && (
        <div className="mb-5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
          {resendSuccess}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {!emailParam && (
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="verify-email"
              className="text-sm font-medium text-white/70"
            >
              Email address
            </label>
            <input
              id="verify-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@university.edu"
              required
              className="w-full rounded-lg border border-white/10 bg-white/[0.05] px-3 py-2.5 text-sm text-white placeholder:text-white/25 outline-none transition-colors focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="verify-otp"
            className="text-sm font-medium text-white/70 text-center"
          >
            6-Digit Verification Code
          </label>
          <input
            id="verify-otp"
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            placeholder="123456"
            autoFocus
            className="w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-center text-2xl font-mono tracking-[0.5em] text-white placeholder:text-white/20 outline-none transition-colors focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
          />
          <p className="text-center text-xs text-white/40 mt-1">
            Code expires in 10 minutes
          </p>
        </div>

        <button
          type="submit"
          disabled={verifyMutation.isPending || otp.length !== 6 || !email}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {verifyMutation.isPending ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Verifying code…
            </>
          ) : (
            "Verify Account"
          )}
        </button>
      </form>

      <div className="mt-6 flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={handleResend}
          disabled={cooldown > 0 || resendMutation.isPending || !email}
          className="inline-flex items-center gap-1.5 text-xs text-indigo-400 transition-colors hover:text-indigo-300 disabled:text-white/30 disabled:cursor-not-allowed"
        >
          {resendMutation.isPending ? (
            <>
              <Loader2 size={13} className="animate-spin" />
              Sending…
            </>
          ) : (
            <>
              <RotateCcw size={13} />
              {cooldown > 0
                ? `Resend code in ${cooldown}s`
                : "Didn't receive code? Resend"}
            </>
          )}
        </button>

        <p className="text-sm text-white/40">
          Already verified?{" "}
          <Link
            href="/login"
            className="font-medium text-indigo-400 transition-colors hover:text-indigo-300"
          >
            Log in
          </Link>
        </p>
      </div>
    </AuthCenteredLayout>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center p-8 text-white/50">
          <Loader2 className="animate-spin" size={24} />
        </div>
      }
    >
      <VerifyOtpContent />
    </Suspense>
  );
}
