import { useState, useEffect, useRef } from 'react';

/**
 * A custom React Native hook to debounce a state value change.
 * Optionally triggers an onChange callback when the debounced value updates.
 *
 * @template T The type of the value to debounce
 * @param value The value to be debounced
 * @param delay The delay in milliseconds
 * @param onChange Optional callback triggered with the new debounced value
 * @returns The debounced value
 */
export function useDebounce<T>(
  value: T,
  delay: number,
  onChange?: (value: T) => void
): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
      if (onChangeRef.current) {
        onChangeRef.current(value);
      }
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}
