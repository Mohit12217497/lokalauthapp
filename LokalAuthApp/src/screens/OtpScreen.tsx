import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { getOtpExpiryMs, getMaxAttempts } from '../services/otpManager';
import { useOtpCountdown } from '../hooks/useOtpCountdown';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#1a1a2e',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#eee',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#a0a0a0',
    marginBottom: 8,
  },
  email: {
    fontSize: 14,
    color: '#e94560',
    marginBottom: 24,
  },
  input: {
    backgroundColor: '#16213e',
    borderRadius: 12,
    padding: 16,
    fontSize: 24,
    color: '#eee',
    letterSpacing: 8,
    textAlign: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#0f3460',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  countdownBarWrap: {
    height: 6,
    backgroundColor: '#0f3460',
    borderRadius: 3,
    marginBottom: 16,
    overflow: 'hidden',
  },
  countdownBar: {
    height: '100%',
    backgroundColor: '#e94560',
    borderRadius: 3,
  },
  countdown: {
    fontSize: 14,
    color: '#a0a0a0',
  },
  attempts: {
    fontSize: 14,
    color: '#a0a0a0',
  },
  button: {
    backgroundColor: '#e94560',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonSecondary: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#e94560',
    marginTop: 12,
  },
  buttonDisabled: {
    backgroundColor: '#555',
    opacity: 0.8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  buttonTextSecondary: {
    color: '#e94560',
  },
  error: {
    color: '#e94560',
    fontSize: 14,
    marginTop: 8,
  },
  devOtpBox: {
    backgroundColor: '#0f3460',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#e94560',
  },
  devOtpLabel: {
    fontSize: 12,
    color: '#a0a0a0',
    marginBottom: 4,
  },
  devOtpCode: {
    fontSize: 28,
    color: '#e94560',
    fontWeight: '700',
    letterSpacing: 6,
  },
});

const OTP_EXPIRY_MS = getOtpExpiryMs();
const MAX_ATTEMPTS = getMaxAttempts();

interface OtpScreenProps {
  email: string;
  otpExpiresAt: number | null;
  devOtp?: string | null;
  onVerify: (code: string) => void;
  onResend: () => void;
  onBack?: () => void;
  isLoading?: boolean;
  errorMessage?: string | null;
}

export function OtpScreen({
  email,
  otpExpiresAt,
  devOtp,
  onVerify,
  onResend,
  onBack,
  isLoading,
  errorMessage,
}: OtpScreenProps) {
  const [code, setCode] = useState('');
  const { secondsLeft } = useOtpCountdown(otpExpiresAt, 60);

  const handleVerify = useCallback(() => {
    if (code.trim().length === 6) onVerify(code.trim());
  }, [code, onVerify]);

  const valid = code.trim().length === 6;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Text style={styles.title}>Enter OTP</Text>
      <Text style={styles.subtitle}>We sent a 6-digit code to</Text>
      <Text style={styles.email}>{email}</Text>

      {devOtp ? (
        <View style={styles.devOtpBox}>
          <Text style={styles.devOtpLabel}>Your OTP (no email sent – for testing):</Text>
          <Text style={styles.devOtpCode}>{devOtp}</Text>
        </View>
      ) : null}

      <TextInput
        style={styles.input}
        placeholder="000000"
        placeholderTextColor="#666"
        value={code}
        onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, 6))}
        keyboardType="number-pad"
        maxLength={6}
        editable={!isLoading}
      />

      <View style={styles.row}>
        {secondsLeft != null && (
          <Text style={styles.countdown}>
            {secondsLeft > 0 ? `Expires in ${secondsLeft}s` : 'Expired'}
          </Text>
        )}
        <Text style={styles.attempts}>Max {MAX_ATTEMPTS} attempts</Text>
      </View>
      {secondsLeft != null && (
        <View style={styles.countdownBarWrap}>
          <View
            style={[
              styles.countdownBar,
              { width: `${Math.max(0, (secondsLeft / 60) * 100)}%` },
            ]}
          />
        </View>
      )}

      {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}

      <TouchableOpacity
        style={[styles.button, (!valid || isLoading) && styles.buttonDisabled]}
        onPress={handleVerify}
        disabled={!valid || isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Verify & Log in</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={[styles.button, styles.buttonSecondary]} onPress={onResend}>
        <Text style={[styles.buttonText, styles.buttonTextSecondary]}>Resend OTP</Text>
      </TouchableOpacity>

      {onBack && (
        <TouchableOpacity style={[styles.button, styles.buttonSecondary]} onPress={onBack}>
          <Text style={[styles.buttonText, styles.buttonTextSecondary]}>Back to Email</Text>
        </TouchableOpacity>
      )}
    </KeyboardAvoidingView>
  );
}
