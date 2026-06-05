import { useState, useEffect, useRef, useCallback } from 'react';

export interface UseCountdownOptions {
  /** The starting countdown time in seconds */
  initialSeconds: number;
  /** The countdown tick interval in milliseconds (defaults to 1000ms) */
  intervalMs?: number;
  /** Callback triggered when the countdown reaches 0 */
  onExpire?: () => void;
  /** Callback triggered on every tick, receiving the seconds remaining */
  onTick?: (secondsRemaining: number) => void;
}

/**
 * A custom React Native hook to manage a countdown timer.
 *
 * @param options Countdown configuration options
 * @returns Object containing countdown state and control functions
 */
export function useCountdown({
  initialSeconds,
  intervalMs = 1000,
  onExpire,
  onTick,
}: UseCountdownOptions) {
  const [seconds, setSeconds] = useState<number>(initialSeconds);
  const [isActive, setIsActive] = useState<boolean>(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Store callbacks in refs to prevent timer re-creation when callbacks change.
  const onExpireRef = useRef(onExpire);
  const onTickRef = useRef(onTick);
  onExpireRef.current = onExpire;
  onTickRef.current = onTick;

  const start = useCallback((): void => {
    setIsActive(true);
  }, []);

  const pause = useCallback((): void => {
    setIsActive(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const reset = useCallback(
    (newInitialSeconds?: number): void => {
      setIsActive(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      setSeconds(newInitialSeconds !== undefined ? newInitialSeconds : initialSeconds);
    },
    [initialSeconds]
  );

  useEffect(() => {
    if (!isActive) return;

    timerRef.current = setInterval(() => {
      setSeconds((prev) => {
        if (prev <= 1) {
          setIsActive(false);
          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }
          if (onExpireRef.current) {
            onExpireRef.current();
          }
          return 0;
        }

        const nextVal = prev - 1;
        if (onTickRef.current) {
          onTickRef.current(nextVal);
        }
        return nextVal;
      });
    }, intervalMs);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isActive, intervalMs]);

  return { seconds, isActive, start, pause, reset };
}
