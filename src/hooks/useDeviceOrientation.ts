import { useEffect, useState, useRef } from 'react';
import { Dimensions } from 'react-native';

export type Orientation = 'PORTRAIT' | 'LANDSCAPE';

/**
 * A custom React Native hook that monitors and returns the device orientation dynamically.
 * Updates on device rotation or dimension changes, and optionally fires an onChange callback.
 *
 * @param onChange Optional callback triggered when the orientation changes, receiving the new orientation
 * @returns The current orientation status ('PORTRAIT' | 'LANDSCAPE')
 */
export function useDeviceOrientation(
  onChange?: (orientation: Orientation) => void
): Orientation {
  const checkLandscape = (): boolean => {
    const { width, height } = Dimensions.get('window');
    return width > height;
  };

  const [orientation, setOrientation] = useState<Orientation>(
    checkLandscape() ? 'LANDSCAPE' : 'PORTRAIT'
  );

  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    const handleDimensionsChange = () => {
      const nextOrientation = checkLandscape() ? 'LANDSCAPE' : 'PORTRAIT';
      setOrientation(nextOrientation);
      if (onChangeRef.current) {
        onChangeRef.current(nextOrientation);
      }
    };

    const subscription = Dimensions.addEventListener('change', handleDimensionsChange);

    return () => {
      subscription.remove();
    };
  }, []);

  return orientation;
}
