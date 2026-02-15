export type AuthScreen = 'login' | 'otp' | 'session';

export interface OtpEntry {
  code: string;
  expiresAt: number;
  attemptsUsed: number;
}

export type OtpStore = Record<string, OtpEntry>;

export interface SessionInfo {
  email: string;
  startedAt: number;
}

export type AnalyticsEvent =
  | { type: 'otp_generated'; email: string; at: number }
  | { type: 'otp_validation_success'; email: string; at: number }
  | { type: 'otp_validation_failure'; email: string; reason: string; at: number }
  | { type: 'logout'; email: string; sessionDurationMs: number; at: number };
