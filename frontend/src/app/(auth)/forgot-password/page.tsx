"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import {
  Loader2,
  Mail,
  Lock,
  KeyRound,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
} from "lucide-react";
import {
  useForgotPassword,
  useResetPassword,
  getAuthError,
} from "@/hooks/use-auth";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { AuthCenteredLayout } from "@/components/auth-centered-layout";

// ─── Step 1 Schema: Request Code ───────────────────────────────────────────────

const forgotSchema = z.object({
  email: z.string().trim().email("Enter a valid university/academic email"),
});

type ForgotFormValues = z.infer<typeof forgotSchema>;

// ─── Step 2 Schema: Reset Password ─────────────────────────────────────────────

const resetSchema = z
  .object({
    otp: z.string().trim().length(6, "Reset code must be exactly 6 digits"),
    newPassword: z.string().min(8, "New password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type ResetFormValues = z.infer<typeof resetSchema>;

// ─── Page Component ───────────────────────────────────────────────────────────

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<1 | 2>(1);
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const forgotMutation = useForgotPassword();
  const resetMutation = useResetPassword();

  // Step 1 Form
  const {
    register: registerForgot,
    handleSubmit: handleSubmitForgot,
    formState: { errors: errorsForgot },
  } = useForm<ForgotFormValues>({
    resolver: zodResolver(forgotSchema),
  });

  // Step 2 Form
  const {
    register: registerReset,
    handleSubmit: handleSubmitReset,
    watch: watchReset,
    formState: { errors: errorsReset },
  } = useForm<ResetFormValues>({
    resolver: zodResolver(resetSchema),
    mode: "onChange",
  });

  const watchedPassword = watchReset("newPassword") || "";
  const watchedConfirm = watchReset("confirmPassword") || "";
  const isMatch =
    watchedConfirm.length > 0 && watchedPassword === watchedConfirm;

  const onForgotSubmit = (data: ForgotFormValues) => {
    forgotMutation.mutate(
      { email: data.email.trim() },
      {
        onSuccess: () => {
          setSubmittedEmail(data.email.trim());
          setStep(2);
        },
      }
    );
  };

  const onResetSubmit = (data: ResetFormValues) => {
    resetMutation.mutate(
      {
        email: submittedEmail,
        otp: data.otp.trim(),
        newPassword: data.newPassword,
      },
      {
        onSuccess: () => {
          setIsSuccess(true);
        },
      }
    );
  };

  if (isSuccess) {
    return (
      <AuthCenteredLayout>
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
            <CheckCircle2 size={30} />
          </div>
          <h1 className="text-2xl font-bold text-white">Password reset!</h1>
          <p className="mt-2 text-sm text-white/60">
            Your password has been successfully updated. You can now log in with
            your new password.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-opacity hover:opacity-95"
          >
            Proceed to Log in
          </Link>
        </div>
      </AuthCenteredLayout>
    );
  }

  return (
    <AuthCenteredLayout>
      <div className="mb-6 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
          <KeyRound size={24} />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          {step === 1 ? "Forgot password?" : "Reset your password"}
        </h1>
        <p className="mt-1.5 text-sm text-white/50">
          {step === 1
            ? "Enter your email address to receive a 6-digit reset code"
            : `Enter the 6-digit code sent to ${submittedEmail}`}
        </p>
      </div>

      {/* Step 1 Error */}
      {step === 1 && forgotMutation.error && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3.5 text-sm text-red-400">
          <AlertCircle size={18} className="shrink-0" />
          <span>{getAuthError(forgotMutation.error)}</span>
        </div>
      )}

      {/* Step 2 Error */}
      {step === 2 && resetMutation.error && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3.5 text-sm text-red-400">
          <AlertCircle size={18} className="shrink-0" />
          <span>{getAuthError(resetMutation.error)}</span>
        </div>
      )}

      {step === 1 ? (
        /* ─── Step 1: Send Code ────────────────────────────────────────────── */
        <form
          onSubmit={handleSubmitForgot(onForgotSubmit)}
          noValidate
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <Label
              htmlFor="forgot-email"
              className="text-xs font-semibold uppercase tracking-wider text-white/70"
            >
              University email
            </Label>
            <div className="relative">
              <Mail
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/30"
              />
              <Input
                id="forgot-email"
                type="email"
                placeholder="alex@university.edu"
                autoComplete="email"
                className="h-10 border-white/10 bg-white/[0.05] pl-9 pr-3 text-sm text-white placeholder:text-white/25 focus-visible:border-indigo-500 focus-visible:ring-indigo-500/25"
                {...registerForgot("email")}
              />
            </div>
            {errorsForgot.email && (
              <p className="text-xs text-red-400">{errorsForgot.email.message}</p>
            )}
          </div>

          <Button
            type="submit"
            disabled={forgotMutation.isPending}
            className="mt-2 h-11 w-full gap-2 rounded-xl bg-gradient-to-r from-indigo-500 via-indigo-600 to-violet-600 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:opacity-95 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {forgotMutation.isPending ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Sending reset code…
              </>
            ) : (
              "Send reset code"
            )}
          </Button>
        </form>
      ) : (
        /* ─── Step 2: Enter Code & New Password ────────────────────────────── */
        <form
          onSubmit={handleSubmitReset(onResetSubmit)}
          noValidate
          className="space-y-4"
        >
          {/* 6-Digit Code */}
          <div className="space-y-1.5">
            <Label
              htmlFor="reset-otp"
              className="text-xs font-semibold uppercase tracking-wider text-white/70"
            >
              6-Digit Reset Code
            </Label>
            <Input
              id="reset-otp"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="123456"
              autoFocus
              className="h-10 border-white/10 bg-white/[0.05] text-center font-mono text-lg tracking-[0.4em] text-white placeholder:text-white/20 focus-visible:border-indigo-500 focus-visible:ring-indigo-500/25"
              {...registerReset("otp")}
            />
            {errorsReset.otp && (
              <p className="text-xs text-red-400">{errorsReset.otp.message}</p>
            )}
          </div>

          {/* New Password */}
          <div className="space-y-1.5">
            <Label
              htmlFor="reset-new-password"
              className="text-xs font-semibold uppercase tracking-wider text-white/70"
            >
              New password
            </Label>
            <div className="relative">
              <Lock
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/30"
              />
              <Input
                id="reset-new-password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                autoComplete="new-password"
                className="h-10 border-white/10 bg-white/[0.05] pl-9 pr-10 text-sm text-white placeholder:text-white/25 focus-visible:border-indigo-500 focus-visible:ring-indigo-500/25"
                {...registerReset("newPassword")}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 transition-colors hover:text-white focus:outline-none"
                tabIndex={-1}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errorsReset.newPassword && (
              <p className="text-xs text-red-400">
                {errorsReset.newPassword.message}
              </p>
            )}
          </div>

          {/* Confirm New Password */}
          <div className="space-y-1.5">
            <Label
              htmlFor="reset-confirm-password"
              className="text-xs font-semibold uppercase tracking-wider text-white/70"
            >
              Confirm new password
            </Label>
            <div className="relative">
              <Lock
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/30"
              />
              <Input
                id="reset-confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="••••••••"
                autoComplete="new-password"
                className="h-10 border-white/10 bg-white/[0.05] pl-9 pr-10 text-sm text-white placeholder:text-white/25 focus-visible:border-indigo-500 focus-visible:ring-indigo-500/25"
                {...registerReset("confirmPassword")}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 transition-colors hover:text-white focus:outline-none"
                tabIndex={-1}
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
              >
                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errorsReset.confirmPassword ? (
              <p className="text-xs text-red-400">
                {errorsReset.confirmPassword.message}
              </p>
            ) : watchedConfirm.length > 0 ? (
              <div className="flex items-center gap-1.5 pt-0.5 text-xs">
                {isMatch ? (
                  <span className="flex items-center gap-1 text-emerald-400">
                    <CheckCircle2 size={12} /> Passwords match
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-amber-400">
                    Passwords do not match yet
                  </span>
                )}
              </div>
            ) : null}
          </div>

          <Button
            type="submit"
            disabled={resetMutation.isPending}
            className="mt-2 h-11 w-full gap-2 rounded-xl bg-gradient-to-r from-indigo-500 via-indigo-600 to-violet-600 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:opacity-95 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {resetMutation.isPending ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Resetting password…
              </>
            ) : (
              "Set new password"
            )}
          </Button>

          <button
            type="button"
            onClick={() => setStep(1)}
            className="flex w-full items-center justify-center gap-1.5 pt-2 text-xs text-white/50 transition-colors hover:text-white"
          >
            <ArrowLeft size={13} /> Change email address
          </button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-white/40">
        Remember your password?{" "}
        <Link
          href="/login"
          className="font-medium text-indigo-400 transition-colors hover:text-indigo-300 hover:underline"
        >
          Back to log in
        </Link>
      </p>
    </AuthCenteredLayout>
  );
}
