import { useEffect, useState, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';

export interface UseAppStateOptions {
  /** Callback triggered whenever the AppState changes */
  onChange?: (status: AppStateStatus) => void;
  /** Callback triggered when the application enters the foreground (active) */
  onForeground?: () => void;
  /** Callback triggered when the application enters the background or becomes inactive */
  onBackground?: () => void;
}

/**
 * A custom React Native hook to track the application's current AppState.
 *
 * @param options Callback options for AppState transitions
 * @returns The current AppStateStatus ('active' | 'background' | 'inactive')
 */
export function useAppState(options?: UseAppStateOptions): AppStateStatus {
  const [appState, setAppState] = useState<AppStateStatus>(AppState.currentState);

  // Store options in refs to prevent unnecessary re-subscriptions on options reference changes.
  const optionsRef = useRef(options);
  optionsRef.current = options;

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      const currentOptions = optionsRef.current;
      const prevAppState = appState;

      setAppState(nextAppState);

      if (currentOptions?.onChange) {
        currentOptions.onChange(nextAppState);
      }

      if (nextAppState === 'active' && prevAppState !== 'active') {
        currentOptions?.onForeground?.();
      } else if (
        (nextAppState === 'background' || nextAppState === 'inactive') &&
        prevAppState === 'active'
      ) {
        currentOptions?.onBackground?.();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [appState]);

  return appState;
}
