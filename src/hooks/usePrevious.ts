import { useEffect, useRef } from 'react';

/**
 * A custom React hook to track the previous value of a state or prop.
 *
 * @template T The type of the value to track
 * @param value The current value
 * @returns The value from the previous render, or `undefined` on the initial render
 */
export function usePrevious<T>(value: T): T | undefined {
  const ref = useRef<T | undefined>(undefined);

  useEffect(() => {
    ref.current = value;
  }, [value]);

  return ref.current;
}
