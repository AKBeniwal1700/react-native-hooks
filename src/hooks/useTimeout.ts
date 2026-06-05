import { useEffect, useRef } from 'react';

/**
 * A declarative React hook wrapper for `setTimeout`.
 * Automatically clears the timeout on unmount, handles dynamically changing callbacks,
 * and allows canceling the timeout by passing `null` as the delay.
 *
 * @param callback The function to execute after the delay
 * @param delay The delay timing in milliseconds. Pass `null` to cancel/stop the timeout.
 */
export function useTimeout(callback: () => void, delay: number | null): void {
  const savedCallback = useRef<() => void>(callback);

  // Keep track of the latest callback.
  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  // Set up the timeout.
  useEffect(() => {
    if (delay === null) return;

    const tick = (): void => {
      savedCallback.current();
    };

    const id = setTimeout(tick, delay);
    return () => clearTimeout(id);
  }, [delay]);
}
