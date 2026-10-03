"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import {
  getCurrentStudent,
  loginStudent,
  registerStudent,
  verifyOtp,
  resendOtp,
} from "@/lib/api-client";
import { useAuthStore } from "@/store/auth-store";
import type {
  LoginPayload,
  RegisterPayload,
  VerifyOtpPayload,
  ResendOtpPayload,
} from "@/types/auth";
import { AxiosError } from "axios";

// ─── useLogin ─────────────────────────────────────────────────────────────────

export function useLogin() {
  const { setTokens } = useAuthStore();
  const router = useRouter();

  return useMutation({
    mutationFn: (data: LoginPayload) => loginStudent(data),
    onSuccess: (tokens) => {
      setTokens(tokens);
      router.push("/dashboard");
    },
  });
}

// ─── useRegister ──────────────────────────────────────────────────────────────

export function useRegister() {
  const router = useRouter();

  return useMutation({
    mutationFn: (data: RegisterPayload) => registerStudent(data),
    onSuccess: (data) => {
      router.push(`/verify-otp?email=${encodeURIComponent(data.email)}`);
    },
  });
}

// ─── useVerifyOtp ─────────────────────────────────────────────────────────────

export function useVerifyOtp() {
  const { setTokens } = useAuthStore();
  const router = useRouter();

  return useMutation({
    mutationFn: (data: VerifyOtpPayload) => verifyOtp(data),
    onSuccess: (tokens) => {
      setTokens(tokens);
      router.push("/dashboard");
    },
  });
}

// ─── useResendOtp ─────────────────────────────────────────────────────────────

export function useResendOtp() {
  return useMutation({
    mutationFn: (data: ResendOtpPayload) => resendOtp(data),
  });
}

// ─── useForgotPassword ────────────────────────────────────────────────────────

export function useForgotPassword() {
  return useMutation({
    mutationFn: (data: import("@/types/auth").ForgotPasswordPayload) =>
      import("@/lib/api-client").then((m) => m.forgotPassword(data)),
  });
}

// ─── useResetPassword ───────────────────────────────────────────────────────────

export function useResetPassword() {
  return useMutation({
    mutationFn: (data: import("@/types/auth").ResetPasswordPayload) =>
      import("@/lib/api-client").then((m) => m.resetPassword(data)),
  });
}

// ─── useCurrentStudent ────────────────────────────────────────────────────────

export function useCurrentStudent() {
  const { isAuthenticated } = useAuthStore();

  return useQuery({
    queryKey: ["currentStudent"],
    queryFn: getCurrentStudent,
    enabled: isAuthenticated, // only fetch when logged in
    retry: false,
  });
}

// ─── Helper to extract a user-friendly error message ─────────────────────────

export function getAuthError(error: unknown): string {
  if (error instanceof AxiosError) {
    const msg = error.response?.data?.message;
    if (typeof msg === "string") return msg;
    if (Array.isArray(msg)) return msg.join(", ");
  }
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}
