import { useState, useCallback, useRef } from 'react';
import { LayoutChangeEvent, LayoutRectangle } from 'react-native';

export interface UseLayoutOptions {
  /** Callback triggered when the view dimensions or positions change */
  onChange?: (layout: LayoutRectangle) => void;
}

/**
 * A custom React Native hook to dynamically measure the size and position of a view.
 * Useful for building custom alignments, dropdown positioning, and layouts.
 *
 * @param options Optional configuration, including an onChange callback
 * @returns A read-only tuple containing:
 *  - `layout`: The current layout rectangle metrics (`x`, `y`, `width`, `height`)
 *  - `onLayout`: The event callback function to pass to the target component's `onLayout` prop
 */
export function useLayout(options?: UseLayoutOptions): readonly [
  LayoutRectangle,
  (e: LayoutChangeEvent) => void
] {
  const [layout, setLayout] = useState<LayoutRectangle>({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  });

  const optionsRef = useRef(options);
  optionsRef.current = options;

  const onLayout = useCallback((e: LayoutChangeEvent): void => {
    const nextLayout = e.nativeEvent.layout;
    setLayout(nextLayout);
    if (optionsRef.current?.onChange) {
      optionsRef.current.onChange(nextLayout);
    }
  }, []);

  return [layout, onLayout] as const;
}
