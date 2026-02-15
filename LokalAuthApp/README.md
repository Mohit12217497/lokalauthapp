# Lokal Auth App

React Native (Expo) passwordless login with Email + OTP and a Session screen that tracks login duration. No backend – all logic runs on device.

---

## Setup (minimal)

```bash
npm install
npx expo start
```

Press `w` for web or scan QR with Expo Go. For web, run once:

```bash
npx expo install react-native-web @expo/metro-runtime expo-asset
```

**OTP for testing:** No email is sent. After tapping Send OTP, the next screen shows the 6-digit code in a box; type it and tap Verify & Log in. The code is also logged in the terminal/console in dev.

---

## Documentation (as required)

### 1. OTP logic and expiry handling

- **Generate:** On Send OTP / Resend, a random 6-digit code is created. It is stored per email with `expiresAt = now + 60s` and `attemptsUsed = 0`. Any previous OTP for that email is replaced.
- **Expiry:** Each OTP has an `expiresAt` timestamp. During validation we check `Date.now() > expiresAt`; if true we return `expired` and the user must request a new OTP.
- **Attempts:** Each wrong code increments `attemptsUsed`. After 3 failed attempts we return `max_attempts` and the user must resend to get a new OTP (which resets attempts).
- **Resend:** Resend calls the same generate function; the new OTP overwrites the old one and resets attempts.

### 2. Data structures used and why

- **OtpStore:** `Record<string, OtpEntry>` – key is normalized email (trim + lowercase), value is the current OTP entry. Storing per email keeps each user’s OTP and attempt count separate and lets resend replace only that email’s entry.
- **OtpEntry:** `{ code: string, expiresAt: number, attemptsUsed: number }` – enough to validate, enforce 60s expiry, and enforce 3 attempts without extra state.
- **Session:** For the Session screen we use `startedAt` (Unix ms). Session is also persisted in AsyncStorage as `{ email, startedAt }` so the app can restore the session on reopen (bonus).

### 3. Which external SDK you chose and why

I chose **React Native AsyncStorage** (with docs: https://react-native-async-storage.github.io/async-storage/). It doesn’t need a backend or API keys, so the app runs with minimal setup. I use it to:

- **Log events:** OTP generated, OTP validation success, OTP validation failure, Logout (with session duration). Events are appended to a JSON array in AsyncStorage (key `@lokal_auth/analytics_events`).
- **Persist session (bonus):** On login we save `{ email, startedAt }`; on app load we restore it so the user stays on the Session screen with the timer continuing from the original login. Logout clears the stored session.

### 4. What GPT helped with vs what you understood and implemented

- **GPT:** Expo + TypeScript project setup, suggested folder structure (screens, hooks, services, types), and README structure.
- **Implemented myself:** OTP logic (per-email store, expiry, max attempts, resend behaviour). `useSessionTimer` hook (refs so timer doesn’t reset on re-render, cleanup on unmount, AppState so background/foreground doesn’t break the timer). `useOtpCountdown` hook for the OTP expiry countdown. AsyncStorage integration (event log + session save/load) after reading the docs. All edge cases (expired, wrong code, max attempts, resend). Visual countdown (progress bar) on the OTP screen. No global mutable state; no setInterval leaks; no logic inside JSX.

---

## Requirements checklist

- Email + OTP login: user enters email → Send OTP → 6-digit OTP generated locally → user enters OTP to log in.
- OTP: 6 digits, 60s expiry, max 3 attempts; new OTP invalidates old and resets attempts; stored per email.
- Session screen: session start time, live duration (mm:ss), Logout; timer does not reset on re-render, stops on logout, cleans up on unmount; AppState handled so background/foreground doesn’t break the timer.
- SDK: AsyncStorage; logs OTP generated, validation success, validation failure, logout.
- Edge cases: expired OTP, incorrect OTP, exceeded attempts, resend resets state, app background/foreground.
- Bonus: visual countdown (progress bar), custom hooks (useSessionTimer, useOtpCountdown), session persisted with storage.

---

## Project structure

```
src/
  screens/   – LoginScreen, OtpScreen, SessionScreen
  hooks/     – useSessionTimer, useOtpCountdown
  services/  – otpManager, analytics (events + session)
  types/      – auth.ts
```

Tech: React Native (Expo), TypeScript, functional components only, hooks (useState, useEffect, useMemo, useRef). No Redux. No global mutable variables.
