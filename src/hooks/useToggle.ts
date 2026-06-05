import { useState, useCallback, useRef } from 'react';

export interface UseToggleOptions {
  /** Callback triggered when the boolean state changes */
  onChange?: (value: boolean) => void;
  /** Callback triggered when the state becomes true */
  onTrue?: () => void;
  /** Callback triggered when the state becomes false */
  onFalse?: () => void;
}

/**
 * A custom React hook to manage and toggle a boolean state.
 *
 * @param initialValue The initial boolean state (defaults to `false`)
 * @param options Optional callbacks for toggling transitions
 * @returns A read-only tuple containing:
 *  - `value`: The current boolean state.
 *  - `toggle`: A memoized function to toggle the state or set it to a specific boolean value.
 */
export function useToggle(
  initialValue: boolean = false,
  options?: UseToggleOptions
): readonly [boolean, (valueOrEvent?: unknown) => void] {
  const [value, setValue] = useState<boolean>(initialValue);

  const optionsRef = useRef(options);
  optionsRef.current = options;

  const toggle = useCallback((valueOrEvent?: unknown): void => {
    setValue((currentVal) => {
      let nextVal: boolean;
      if (typeof valueOrEvent === 'boolean') {
        nextVal = valueOrEvent;
      } else {
        nextVal = !currentVal;
      }

      if (nextVal !== currentVal) {
        optionsRef.current?.onChange?.(nextVal);
        if (nextVal) {
          optionsRef.current?.onTrue?.();
        } else {
          optionsRef.current?.onFalse?.();
        }
      }

      return nextVal;
    });
  }, []);

  return [value, toggle] as const;
}
