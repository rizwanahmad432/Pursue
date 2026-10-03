import axios from "axios";
import type { AuthTokens, LoginPayload, RegisterPayload, StudentProfile } from "@/types/auth";
import { useAuthStore } from "@/store/auth-store";

// ─── Axios instance ────────────────────────────────────────────────────────────

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001",
  headers: { "Content-Type": "application/json" },
});

// ─── Request interceptor — attach Bearer token ─────────────────────────────────

apiClient.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    try {
      let token: string | null | undefined = null;
      // 1. Try store state
      token = useAuthStore.getState()?.accessToken;

      // 2. Fallback to localStorage
      if (!token) {
        const raw = localStorage.getItem("pursue-auth");
        if (raw) {
          const parsed = JSON.parse(raw) as { state?: { accessToken?: string } };
          token = parsed?.state?.accessToken;
        }
      }

      if (token && typeof token === "string" && token.trim().length > 0 && token !== "undefined" && token !== "null") {
        config.headers.Authorization = `Bearer ${token.trim()}`;
      }
    } catch {
      // silently ignore parse errors
    }
  }
  return config;
});

// ─── Typed API functions ───────────────────────────────────────────────────────

export async function registerStudent(
  data: RegisterPayload
): Promise<{ message: string; email: string }> {
  const res = await apiClient.post<{ message: string; email: string }>(
    "/auth/register",
    data
  );
  return res.data;
}

export async function loginStudent(data: LoginPayload): Promise<AuthTokens> {
  const res = await apiClient.post<AuthTokens>("/auth/login", data);
  return res.data;
}

export async function getCurrentStudent(): Promise<StudentProfile> {
  const res = await apiClient.get<StudentProfile>("/auth/me");
  return res.data;
}

export async function verifyOtp(data: import("@/types/auth").VerifyOtpPayload): Promise<AuthTokens> {
  const res = await apiClient.post<AuthTokens>("/auth/verify-otp", data);
  return res.data;
}

export async function resendOtp(
  data: import("@/types/auth").ResendOtpPayload
): Promise<import("@/types/auth").AuthMessageResponse> {
  const res = await apiClient.post<import("@/types/auth").AuthMessageResponse>(
    "/auth/resend-otp",
    data
  );
  return res.data;
}

export async function forgotPassword(
  data: import("@/types/auth").ForgotPasswordPayload
): Promise<import("@/types/auth").AuthMessageResponse> {
  const res = await apiClient.post<import("@/types/auth").AuthMessageResponse>(
    "/auth/forgot-password",
    data
  );
  return res.data;
}

export async function resetPassword(
  data: import("@/types/auth").ResetPasswordPayload
): Promise<import("@/types/auth").AuthMessageResponse> {
  const res = await apiClient.post<import("@/types/auth").AuthMessageResponse>(
    "/auth/reset-password",
    data
  );
  return res.data;
}
