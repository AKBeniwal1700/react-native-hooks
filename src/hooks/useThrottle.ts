import { useEffect, useRef, useState } from 'react';

/**
 * A custom React hook to throttle updates to a state value.
 * Useful for limiting performance-heavy operations triggered by frequent updates (e.g. dimensions, scroll events).
 *
 * @template T The type of the value to throttle
 * @param value The value to throttle
 * @param limit The throttle cooldown limit in milliseconds
 * @param onChange Optional callback triggered when the throttled value changes
 * @returns The throttled value
 */
export function useThrottle<T>(
  value: T,
  limit: number,
  onChange?: (value: T) => void
): T {
  const [throttledValue, setThrottledValue] = useState<T>(value);
  const lastRan = useRef<number>(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    const now = Date.now();
    const timeRemaining = limit - (now - lastRan.current);

    const updateValue = (val: T) => {
      setThrottledValue(val);
      lastRan.current = Date.now();
      if (onChangeRef.current) {
        onChangeRef.current(val);
      }
    };

    if (timeRemaining <= 0) {
      updateValue(value);
    } else {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(() => {
        updateValue(value);
      }, timeRemaining);
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [value, limit]);

  return throttledValue;
}
