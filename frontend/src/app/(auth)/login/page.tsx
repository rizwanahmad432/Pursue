"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import {
  Loader2,
  Eye,
  EyeOff,
  Mail,
  Lock,
  AlertCircle,
} from "lucide-react";
import { useLogin, getAuthError } from "@/hooks/use-auth";
import { GoogleButton } from "@/components/google-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { AuthSplitLayout } from "@/components/auth-split-layout";

// ─── Validation schema with Zod ───────────────────────────────────────────────

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

// ─── Page Component ───────────────────────────────────────────────────────────

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const loginMutation = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data: LoginFormValues) => {
    loginMutation.mutate({
      email: data.email.trim(),
      password: data.password,
    });
  };

  const errorMessage = loginMutation.error
    ? getAuthError(loginMutation.error)
    : null;

  return (
    <AuthSplitLayout mode="login">
      <div className="space-y-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            Welcome back
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-400">
            Log in to continue building your academic profile
          </p>
        </div>

        {/* Google Sign-in */}
        <div>
          <GoogleButton text="Continue with Google" />
        </div>

        {/* Divider */}
        <div className="relative flex items-center justify-center">
          <div className="w-full border-t border-white/10" />
          <span className="absolute bg-[#090d22] px-3 text-[11px] font-medium uppercase tracking-wider text-slate-400">
            or continue with email
          </span>
        </div>

      {/* Server / API error */}
      {errorMessage && (
        <div className="mb-5 flex flex-col gap-1.5 rounded-xl border border-red-500/20 bg-red-500/10 p-3.5 text-sm text-red-400">
          <div className="flex items-center gap-2">
            <AlertCircle size={18} className="shrink-0" />
            <span>{errorMessage}</span>
          </div>
          {errorMessage.toLowerCase().includes("verify your email") && (
            <Link
              href="/verify-otp"
              className="mt-1 inline-block font-semibold text-indigo-400 underline hover:text-indigo-300"
            >
              Verify your email now →
            </Link>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {/* Email */}
        <div className="space-y-1.5">
          <Label
            htmlFor="login-email"
            className="text-xs font-semibold uppercase tracking-wider text-white/70"
          >
            Email address
          </Label>
          <div className="relative">
            <Mail
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/30"
            />
            <Input
              id="login-email"
              type="email"
              placeholder="you@university.edu"
              autoComplete="email"
              className="h-10 border-white/10 bg-white/[0.05] pl-9 pr-3 text-sm text-white placeholder:text-white/25 focus-visible:border-indigo-500 focus-visible:ring-indigo-500/25"
              {...register("email")}
            />
          </div>
          {errors.email && (
            <p className="text-xs text-red-400">{errors.email.message}</p>
          )}
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label
              htmlFor="login-password"
              className="text-xs font-semibold uppercase tracking-wider text-white/70"
            >
              Password
            </Label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-indigo-400 transition-colors hover:text-indigo-300 hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/30"
            />
            <Input
              id="login-password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              autoComplete="current-password"
              className="h-10 border-white/10 bg-white/[0.05] pl-9 pr-10 text-sm text-white placeholder:text-white/25 focus-visible:border-indigo-500 focus-visible:ring-indigo-500/25"
              {...register("password")}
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
          {errors.password && (
            <p className="text-xs text-red-400">{errors.password.message}</p>
          )}
        </div>

        {/* Submit */}
        <Button
          type="submit"
          disabled={loginMutation.isPending}
          className="mt-2 h-11 w-full gap-2 rounded-xl bg-gradient-to-r from-indigo-500 via-indigo-600 to-violet-600 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:opacity-95 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loginMutation.isPending ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Logging in…
            </>
          ) : (
            "Log in"
          )}
        </Button>
      </form>

        <p className="pt-2 text-center text-xs text-slate-400">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-semibold text-indigo-400 transition-colors hover:text-indigo-300 hover:underline"
          >
            Sign up free
          </Link>
        </p>
      </div>
    </AuthSplitLayout>
  );
}
