import { useEffect, useRef } from 'react';

/**
 * A declarative React hook wrapper for `setInterval`.
 * Automatically clears the interval on unmount, safely handles dynamically changing callback references,
 * and allows pausing the interval by passing `null` as the delay.
 *
 * @param callback The function to execute on each interval tick
 * @param delay The interval timing in milliseconds. Pass `null` to pause/stop the interval.
 */
export function useInterval(callback: () => void, delay: number | null): void {
  const savedCallback = useRef<() => void>(callback);

  // Keep track of the latest callback.
  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  // Set up the interval.
  useEffect(() => {
    if (delay === null) return;

    const tick = (): void => {
      savedCallback.current();
    };

    const id = setInterval(tick, delay);
    return () => clearInterval(id);
  }, [delay]);
}
