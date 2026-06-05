import { useRef, useEffect } from 'react';
import { BackHandler, ToastAndroid, Platform } from 'react-native';

export interface UseDoubleTapToExitOptions {
  /** The confirmation message to display in the Toast (defaults to "Press back again to exit") */
  message?: string;
  /** The maximum time window in milliseconds between the two back taps (defaults to 2000ms) */
  delayMs?: number;
  /** Callback triggered on the first back button press (replaces standard Toast alert if provided) */
  onFirstTap?: () => void;
}

/**
 * A custom React Native hook specifically for Android that exits the application
 * only when the user taps the hardware back button twice within a specified delay window.
 * Supports custom action/UI callbacks on the first tap.
 *
 * @param options Configuration options including message, delay window, and a first-tap callback
 */
export function useDoubleTapToExit(options?: UseDoubleTapToExitOptions): void {
  const lastPressRef = useRef<number>(0);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  useEffect(() => {
    if (Platform.OS !== 'android') return;

    const delayMs = optionsRef.current?.delayMs ?? 2000;
    const message = optionsRef.current?.message ?? 'Press back again to exit';

    const onBackPress = (): boolean => {
      const now = Date.now();
      if (lastPressRef.current && now - lastPressRef.current < delayMs) {
        BackHandler.exitApp();
        return true;
      }
      lastPressRef.current = now;

      if (optionsRef.current?.onFirstTap) {
        optionsRef.current.onFirstTap();
      } else {
        ToastAndroid.show(message, ToastAndroid.SHORT);
      }
      return true;
    };

    const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);

    return () => {
      subscription.remove();
    };
  }, []);
}
