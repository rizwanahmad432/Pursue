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
  User,
  Mail,
  Lock,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useRegister, getAuthError } from "@/hooks/use-auth";
import { GoogleButton } from "@/components/google-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { AuthSplitLayout } from "@/components/auth-split-layout";

// ─── Validation schema with Zod ───────────────────────────────────────────────

const registerSchema = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(2, "First name must be at least 2 characters")
      .max(50, "First name is too long"),
    lastName: z
      .string()
      .trim()
      .min(1, "Last name is required")
      .max(50, "Last name is too long"),
    email: z
      .string()
      .trim()
      .email("Enter a valid university/academic email address"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(100, "Password is too long"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

// ─── Page Component ───────────────────────────────────────────────────────────

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const registerMutation = useRegister();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    mode: "onChange",
  });

  const watchedPassword = watch("password") || "";
  const watchedConfirm = watch("confirmPassword") || "";

  const isLengthValid = watchedPassword.length >= 8;
  const isMatch = watchedConfirm.length > 0 && watchedPassword === watchedConfirm;

  const onSubmit = (data: RegisterFormValues) => {
    const fullName = `${data.firstName.trim()} ${data.lastName.trim()}`;
    registerMutation.mutate({
      name: fullName,
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      email: data.email.trim(),
      password: data.password,
    });
  };

  return (
    <AuthSplitLayout mode="register">
      <div className="space-y-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            Create your account
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-400">
            Start building your student portfolio &amp; academic outreach
          </p>
        </div>

        {/* Google Sign-in */}
        <div>
          <GoogleButton text="Sign up with Google" />
        </div>

        {/* Divider */}
        <div className="relative flex items-center justify-center">
          <div className="w-full border-t border-white/10" />
          <span className="absolute bg-[#090d22] px-3 text-[11px] font-medium uppercase tracking-wider text-slate-400">
            or register with email
          </span>
        </div>

      {/* Server / API error */}
      {registerMutation.error && (
        <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-red-500/20 bg-red-500/10 p-3.5 text-sm text-red-400">
          <AlertCircle size={18} className="shrink-0" />
          <span>{getAuthError(registerMutation.error)}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {/* Name Fields (First Name & Last Name Grid) */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {/* First Name */}
          <div className="space-y-1.5">
            <Label
              htmlFor="register-firstname"
              className="text-xs font-semibold uppercase tracking-wider text-white/70"
            >
              First name
            </Label>
            <div className="relative">
              <User
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/30"
              />
              <Input
                id="register-firstname"
                type="text"
                placeholder="Alex"
                autoComplete="given-name"
                className="h-10 border-white/10 bg-white/[0.05] pl-9 pr-3 text-sm text-white placeholder:text-white/25 focus-visible:border-indigo-500 focus-visible:ring-indigo-500/25"
                {...register("firstName")}
              />
            </div>
            {errors.firstName && (
              <p className="text-xs text-red-400">{errors.firstName.message}</p>
            )}
          </div>

          {/* Last Name */}
          <div className="space-y-1.5">
            <Label
              htmlFor="register-lastname"
              className="text-xs font-semibold uppercase tracking-wider text-white/70"
            >
              Last name
            </Label>
            <div className="relative">
              <User
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/30"
              />
              <Input
                id="register-lastname"
                type="text"
                placeholder="Johnson"
                autoComplete="family-name"
                className="h-10 border-white/10 bg-white/[0.05] pl-9 pr-3 text-sm text-white placeholder:text-white/25 focus-visible:border-indigo-500 focus-visible:ring-indigo-500/25"
                {...register("lastName")}
              />
            </div>
            {errors.lastName && (
              <p className="text-xs text-red-400">{errors.lastName.message}</p>
            )}
          </div>
        </div>

        {/* University Email */}
        <div className="space-y-1.5">
          <Label
            htmlFor="register-email"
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
              id="register-email"
              type="email"
              placeholder="alex@university.edu"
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
          <Label
            htmlFor="register-password"
            className="text-xs font-semibold uppercase tracking-wider text-white/70"
          >
            Password
          </Label>
          <div className="relative">
            <Lock
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/30"
            />
            <Input
              id="register-password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              autoComplete="new-password"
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
          {errors.password ? (
            <p className="text-xs text-red-400">{errors.password.message}</p>
          ) : watchedPassword.length > 0 ? (
            <div className="flex items-center gap-1.5 pt-0.5 text-xs">
              {isLengthValid ? (
                <span className="flex items-center gap-1 text-emerald-400">
                  <CheckCircle2 size={12} /> At least 8 characters
                </span>
              ) : (
                <span className="flex items-center gap-1 text-white/40">
                  Must be at least 8 characters
                </span>
              )}
            </div>
          ) : null}
        </div>

        {/* Confirm Password */}
        <div className="space-y-1.5">
          <Label
            htmlFor="register-confirm-password"
            className="text-xs font-semibold uppercase tracking-wider text-white/70"
          >
            Confirm password
          </Label>
          <div className="relative">
            <Lock
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/30"
            />
            <Input
              id="register-confirm-password"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="••••••••"
              autoComplete="new-password"
              className="h-10 border-white/10 bg-white/[0.05] pl-9 pr-10 text-sm text-white placeholder:text-white/25 focus-visible:border-indigo-500 focus-visible:ring-indigo-500/25"
              {...register("confirmPassword")}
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
          {errors.confirmPassword ? (
            <p className="text-xs text-red-400">
              {errors.confirmPassword.message}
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

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={registerMutation.isPending}
          className="mt-2 h-11 w-full gap-2 rounded-xl bg-gradient-to-r from-indigo-500 via-indigo-600 to-violet-600 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:opacity-95 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {registerMutation.isPending ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Creating account…
            </>
          ) : (
            "Create account"
          )}
        </Button>
      </form>

        <p className="pt-2 text-center text-xs text-slate-400">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-indigo-400 transition-colors hover:text-indigo-300 hover:underline"
          >
            Log in
          </Link>
        </p>
      </div>
    </AuthSplitLayout>
  );
}
