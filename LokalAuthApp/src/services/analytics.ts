import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AnalyticsEvent } from '../types/auth';

const EVENTS_KEY = '@lokal_auth/analytics_events';
const SESSION_KEY = '@lokal_auth/session';
const MAX_STORED_EVENTS = 200;

async function appendEvent(event: AnalyticsEvent): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(EVENTS_KEY);
    const list: AnalyticsEvent[] = raw ? JSON.parse(raw) : [];
    list.push(event);
    const trimmed = list.slice(-MAX_STORED_EVENTS);
    await AsyncStorage.setItem(EVENTS_KEY, JSON.stringify(trimmed));
  } catch (e) {
    __DEV__ && console.warn('Analytics append failed', e);
  }
}

export const analytics = {
  async logOtpGenerated(email: string): Promise<void> {
    await appendEvent({ type: 'otp_generated', email, at: Date.now() });
  },

  async logOtpValidationSuccess(email: string): Promise<void> {
    await appendEvent({ type: 'otp_validation_success', email, at: Date.now() });
  },

  async logOtpValidationFailure(email: string, reason: string): Promise<void> {
    await appendEvent({ type: 'otp_validation_failure', email, reason, at: Date.now() });
  },

  async logLogout(email: string, sessionDurationMs: number): Promise<void> {
    await appendEvent({ type: 'logout', email, sessionDurationMs, at: Date.now() });
  },
};

export async function saveSession(email: string, startedAt: number): Promise<void> {
  try {
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify({ email, startedAt }));
  } catch (e) {
    __DEV__ && console.warn('Save session failed', e);
  }
}

export async function getSession(): Promise<{ email: string; startedAt: number } | null> {
  try {
    const raw = await AsyncStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function clearSession(): Promise<void> {
  try {
    await AsyncStorage.removeItem(SESSION_KEY);
  } catch (e) {
    __DEV__ && console.warn('Clear session failed', e);
  }
}
