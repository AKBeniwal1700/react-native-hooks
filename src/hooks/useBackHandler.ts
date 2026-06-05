import { useEffect, useRef } from 'react';
import { BackHandler } from 'react-native';

/**
 * A custom React Native hook to handle Android hardware back button presses.
 *
 * @param handler Callback function. Returning `true` from this handler prevents the default back button behavior (e.g., exiting the app). Returning `false` allows the default behavior to proceed.
 */
export function useBackHandler(handler: () => boolean): void {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    const onBackPress = () => {
      return handlerRef.current();
    };

    const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);

    return () => {
      subscription.remove();
    };
  }, []);
}
