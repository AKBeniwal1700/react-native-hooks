import { useState, useCallback, useEffect, useRef } from 'react';
import { NativeModules, Platform } from 'react-native';

export interface UseClipboardOptions {
  /** Callback triggered when text is successfully copied to the system clipboard via setString */
  onCopy?: (text: string) => void;
}

/**
 * A custom React Native hook to interact with the system clipboard.
 * Fully dependency-free; uses NativeModules.Clipboard for iOS/Android and navigator.clipboard for Web.
 *
 * @param options Configurable options, including an onCopy callback
 * @returns A read-only tuple containing:
 *  - `clipboardData`: The current string content of the clipboard.
 *  - `setString`: A memoized function to write content to the clipboard.
 *  - `getString`: A memoized function to manually refresh and fetch content from the clipboard.
 */
export function useClipboard(options?: UseClipboardOptions): readonly [
  string,
  (text: string) => void,
  () => Promise<string>
] {
  const [clipboardData, setClipboardData] = useState<string>('');

  const optionsRef = useRef(options);
  optionsRef.current = options;

  const getString = useCallback(async (): Promise<string> => {
    try {
      let text = '';
      if (Platform.OS === 'web') {
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
          text = await navigator.clipboard.readText();
        }
      } else {
        const ClipboardModule = NativeModules.Clipboard;
        if (ClipboardModule && typeof ClipboardModule.getString === 'function') {
          text = await ClipboardModule.getString();
        }
      }
      setClipboardData(text);
      return text;
    } catch (error) {
      console.warn('Failed to retrieve content from system clipboard:', error);
      return '';
    }
  }, []);

  const setString = useCallback((text: string): void => {
    try {
      if (Platform.OS === 'web') {
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
          navigator.clipboard.writeText(text);
        }
      } else {
        const ClipboardModule = NativeModules.Clipboard;
        if (ClipboardModule && typeof ClipboardModule.setString === 'function') {
          ClipboardModule.setString(text);
        }
      }
      setClipboardData(text);
      if (optionsRef.current?.onCopy) {
        optionsRef.current.onCopy(text);
      }
    } catch (error) {
      console.warn('Failed to set content to system clipboard:', error);
    }
  }, []);

  useEffect(() => {
    getString();
  }, [getString]);

  return [clipboardData, setString, getString] as const;
}
