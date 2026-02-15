import type { OtpEntry, OtpStore } from '../types/auth';

const OTP_LENGTH = 6;
const OTP_EXPIRY_MS = 60 * 1000;
const MAX_ATTEMPTS = 3;

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function generateDigit(): string {
  return String(Math.floor(Math.random() * 10));
}

export function generateOtp(store: OtpStore, email: string): { store: OtpStore; otp: string } {
  const normalized = normalizeEmail(email);
  let code = '';
  for (let i = 0; i < OTP_LENGTH; i++) {
    code += generateDigit();
  }
  const expiresAt = Date.now() + OTP_EXPIRY_MS;
  const entry: OtpEntry = { code, expiresAt, attemptsUsed: 0 };
  const newStore = { ...store, [normalized]: entry };
  return { store: newStore, otp: code };
}

export type ValidateResult =
  | { valid: true }
  | { valid: false; reason: 'expired' | 'wrong' | 'max_attempts' };

export function validateOtp(
  store: OtpStore,
  email: string,
  inputCode: string
): { store: OtpStore; result: ValidateResult } {
  const normalized = normalizeEmail(email);
  const entry = store[normalized];

  if (!entry) {
    return { store, result: { valid: false, reason: 'expired' } };
  }

  if (entry.attemptsUsed >= MAX_ATTEMPTS) {
    return { store, result: { valid: false, reason: 'max_attempts' } };
  }

  if (Date.now() > entry.expiresAt) {
    return { store, result: { valid: false, reason: 'expired' } };
  }

  if (entry.code !== inputCode.trim()) {
    const newEntry: OtpEntry = { ...entry, attemptsUsed: entry.attemptsUsed + 1 };
    const newStore = { ...store, [normalized]: newEntry };
    const result: ValidateResult =
      newEntry.attemptsUsed >= MAX_ATTEMPTS
        ? { valid: false, reason: 'max_attempts' }
        : { valid: false, reason: 'wrong' };
    return { store: newStore, result };
  }

  return { store, result: { valid: true } };
}

export function getOtpExpiryMs(): number {
  return OTP_EXPIRY_MS;
}

export function getMaxAttempts(): number {
  return MAX_ATTEMPTS;
}
