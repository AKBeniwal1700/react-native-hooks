import { useEffect, useState, useRef } from 'react';
import { Keyboard, KeyboardEvent, Platform } from 'react-native';

export interface KeyboardState {
  /** True if the virtual keyboard is currently visible on the screen */
  keyboardShown: boolean;
  /** The height of the virtual keyboard in screen points */
  keyboardHeight: number;
}

export interface UseKeyboardOptions {
  /** Callback triggered when the keyboard is shown, receiving the keyboard height */
  onShow?: (height: number) => void;
  /** Callback triggered when the keyboard is hidden */
  onHide?: () => void;
  /** Callback triggered when keyboard visibility changes, receiving the new visibility status and height */
  onChange?: (keyboardShown: boolean, keyboardHeight: number) => void;
}

/**
 * A custom React Native hook to monitor keyboard visibility and height.
 * Handles platform differences (willShow/willHide on iOS for smoother transitions, didShow/didHide on Android).
 *
 * @param options Optional callbacks for keyboard events
 * @returns An object containing `keyboardShown` and `keyboardHeight`
 */
export function useKeyboard(options?: UseKeyboardOptions): KeyboardState {
  const [keyboardState, setKeyboardState] = useState<KeyboardState>({
    keyboardShown: false,
    keyboardHeight: 0,
  });

  const optionsRef = useRef(options);
  optionsRef.current = options;

  useEffect(() => {
    const handleKeyboardShow = (e: KeyboardEvent): void => {
      const height = e.endCoordinates.height;
      setKeyboardState({
        keyboardShown: true,
        keyboardHeight: height,
      });
      optionsRef.current?.onShow?.(height);
      optionsRef.current?.onChange?.(true, height);
    };

    const handleKeyboardHide = (): void => {
      setKeyboardState({
        keyboardShown: false,
        keyboardHeight: 0,
      });
      optionsRef.current?.onHide?.();
      optionsRef.current?.onChange?.(false, 0);
    };

    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSubscription = Keyboard.addListener(showEvent, handleKeyboardShow);
    const hideSubscription = Keyboard.addListener(hideEvent, handleKeyboardHide);

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  return keyboardState;
}
