// Shared TypeScript types for auth domain

export interface RegisterPayload {
  name?: string;
  firstName?: string;
  lastName?: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface StudentProfile {
  id: string;
  name: string;
  email: string;
  isGmailConnected?: boolean;
}

export interface VerifyOtpPayload {
  email: string;
  otp: string;
}

export interface ResendOtpPayload {
  email: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  email: string;
  otp: string;
  newPassword: string;
}

export interface AuthMessageResponse {
  message: string;
  email?: string;
}
