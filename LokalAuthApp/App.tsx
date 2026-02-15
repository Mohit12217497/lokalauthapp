import React, { useState, useCallback, useEffect } from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import type { OtpStore } from './src/types/auth';
import { generateOtp, validateOtp } from './src/services/otpManager';
import { analytics, getSession, saveSession, clearSession } from './src/services/analytics';
import { LoginScreen } from './src/screens/LoginScreen';
import { OtpScreen } from './src/screens/OtpScreen';
import { SessionScreen } from './src/screens/SessionScreen';

type Screen = 'login' | 'otp' | 'session';

export default function App() {
  const [screen, setScreen] = useState<Screen>('login');
  const [email, setEmail] = useState('');
  const [otpStore, setOtpStore] = useState<OtpStore>({});
  const [otpExpiresAt, setOtpExpiresAt] = useState<number | null>(null);
  const [sessionStartedAt, setSessionStartedAt] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getSession().then((s) => {
      if (cancelled || !s) return;
      setEmail(s.email);
      setSessionStartedAt(s.startedAt);
      setScreen('session');
    }).finally(() => setReady(true));
    return () => { cancelled = true; };
  }, []);

  const handleSendOtp = useCallback(async (e: string) => {
    setError(null);
    setLoading(true);
    try {
      const { store, otp } = generateOtp(otpStore, e);
      setOtpStore(store);
      setEmail(e);
      setOtpExpiresAt(Date.now() + 60 * 1000);
      setScreen('otp');
      await analytics.logOtpGenerated(e);
      if (__DEV__) console.log('OTP (dev only):', otp);
    } finally {
      setLoading(false);
    }
  }, [otpStore]);

  const handleResendOtp = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const { store } = generateOtp(otpStore, email);
      setOtpStore(store);
      setOtpExpiresAt(Date.now() + 60 * 1000);
      await analytics.logOtpGenerated(email);
    } finally {
      setLoading(false);
    }
  }, [otpStore, email]);

  const handleVerifyOtp = useCallback(async (code: string) => {
    setError(null);
    setLoading(true);
    try {
      const { store, result } = validateOtp(otpStore, email, code);
      setOtpStore(store);

      if (result.valid) {
        await analytics.logOtpValidationSuccess(email);
        const start = Date.now();
        setSessionStartedAt(start);
        setScreen('session');
        setOtpExpiresAt(null);
        await saveSession(email, start);
        return;
      }

      if (result.reason === 'expired') {
        setError('OTP has expired. Please request a new one.');
        await analytics.logOtpValidationFailure(email, 'expired');
      } else if (result.reason === 'max_attempts') {
        setError('Maximum attempts exceeded. Please request a new OTP.');
        await analytics.logOtpValidationFailure(email, 'max_attempts');
      } else {
        setError('Invalid OTP. Please try again.');
        await analytics.logOtpValidationFailure(email, 'wrong');
      }
    } finally {
      setLoading(false);
    }
  }, [otpStore, email]);

  const handleBackToLogin = useCallback(() => {
    setScreen('login');
    setError(null);
  }, []);

  const handleLogout = useCallback(async () => {
    const start = sessionStartedAt ?? 0;
    const duration = Date.now() - start;
    await analytics.logLogout(email, duration);
    await clearSession();
    setScreen('login');
    setEmail('');
    setOtpStore({});
    setOtpExpiresAt(null);
    setSessionStartedAt(null);
    setError(null);
  }, [email, sessionStartedAt]);

  if (!ready) {
    return (
      <>
        <StatusBar style="light" />
        <View style={{ flex: 1, backgroundColor: '#1a1a2e' }} />
      </>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      {screen === 'login' && (
        <LoginScreen
          onSendOtp={handleSendOtp}
          isLoading={loading}
          errorMessage={error}
        />
      )}
      {screen === 'otp' && (
        <OtpScreen
          email={email}
          otpExpiresAt={otpExpiresAt}
          devOtp={otpStore[email.trim().toLowerCase()]?.code}
          onVerify={handleVerifyOtp}
          onResend={handleResendOtp}
          onBack={handleBackToLogin}
          isLoading={loading}
          errorMessage={error}
        />
      )}
      {screen === 'session' && sessionStartedAt != null && (
        <SessionScreen
          email={email}
          startedAt={sessionStartedAt}
          onLogout={handleLogout}
        />
      )}
    </>
  );
}
