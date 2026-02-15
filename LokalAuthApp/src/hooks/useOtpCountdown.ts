import { useEffect, useState } from 'react';

export function useOtpCountdown(
  expiresAt: number | null,
  totalSeconds: number
): { secondsLeft: number | null } {
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

  useEffect(() => {
    if (expiresAt == null) {
      setSecondsLeft(null);
      return;
    }

    const update = () => {
      const left = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
      setSecondsLeft(left);
    };

    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [expiresAt]);

  return { secondsLeft };
}
