import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useSessionTimer } from '../hooks/useSessionTimer';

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
    marginBottom: 32,
  },
  card: {
    backgroundColor: '#16213e',
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#0f3460',
  },
  label: {
    fontSize: 14,
    color: '#a0a0a0',
    marginBottom: 4,
  },
  value: {
    fontSize: 20,
    color: '#eee',
    fontWeight: '600',
  },
  duration: {
    fontSize: 42,
    color: '#e94560',
    fontWeight: '700',
    textAlign: 'center',
    marginVertical: 24,
  },
  button: {
    backgroundColor: '#e94560',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});

function formatTime(ms: number): string {
  const d = new Date(ms);
  return d.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

interface SessionScreenProps {
  email: string;
  startedAt: number;
  onLogout: () => void;
}

export function SessionScreen({ email, startedAt, onLogout }: SessionScreenProps) {
  const displayDuration = useSessionTimer(startedAt, true);

  const startTimeFormatted = useMemo(() => formatTime(startedAt), [startedAt]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Session</Text>
      <Text style={styles.subtitle}>You are logged in</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Email</Text>
        <Text style={styles.value}>{email}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Session started at</Text>
        <Text style={styles.value}>{startTimeFormatted}</Text>
      </View>

      <Text style={styles.label}>Session duration</Text>
      <Text style={styles.duration}>{displayDuration}</Text>

      <TouchableOpacity style={styles.button} onPress={onLogout}>
        <Text style={styles.buttonText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
}
