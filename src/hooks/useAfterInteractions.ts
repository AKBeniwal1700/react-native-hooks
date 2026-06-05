import { useEffect, useState, useRef } from 'react';
import { InteractionManager } from 'react-native';

/**
 * A custom React Native hook that defers execution of intensive tasks or rendering
 * until after navigation transitions or animations have completed.
 * Helps in achieving 60fps / lag-free screen navigation transitions.
 *
 * @param callback Optional callback triggered immediately when transitions/animations complete
 * @returns A boolean indicating if transition interactions have completed
 */
export function useAfterInteractions(callback?: () => void): boolean {
  const [areInteractionsComplete, setComplete] = useState<boolean>(false);

  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    const task = InteractionManager.runAfterInteractions(() => {
      setComplete(true);
      if (callbackRef.current) {
        callbackRef.current();
      }
    });

    return () => {
      task.cancel();
    };
  }, []);

  return areInteractionsComplete;
}
