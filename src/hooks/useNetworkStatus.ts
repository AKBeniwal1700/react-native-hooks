import { useEffect, useState, useCallback, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { usePrevious } from './usePrevious';

export interface NetworkStatus {
  /** True if the network check succeeded, false if it failed or timed out */
  isConnected: boolean | null;
  /** True if internet reachability check succeeded */
  isInternetReachable: boolean | null;
  /** Round-trip ping latency in milliseconds */
  latencyMs: number | null;
  /** Connection quality based on latency ('poor' | 'good' | 'excellent') */
  connectionQuality: 'poor' | 'good' | 'excellent' | null;
  /** Estimated internet download speed in Mbps (automatically measured when online) */
  internetSpeed: number | null;
  /** True if a speed test is currently running */
  isTestingSpeed: boolean;
  /** Triggers a download speed test manually to measure speed in Mbps */
  runSpeedTest: () => Promise<number | null>;
}

export interface UseNetworkStatusOptions {
  /** The URL to ping to verify internet reachability (defaults to google connection test) */
  pingUrl?: string;
  /** The interval in milliseconds to poll the connection (defaults to 30000ms, set to 0 to disable polling) */
  pingIntervalMs?: number;
  /** The fetch timeout in milliseconds (defaults to 5000ms) */
  timeoutMs?: number;
  /** Custom URL to download for the speed test (defaults to a reliable jQuery CDN asset) */
  speedTestUrl?: string;
  /** File size of the speed test URL in bytes (defaults to 90000 bytes for jQuery) */
  speedTestFileSizeInBytes?: number;
  /** If true, disables the automatic speed test on mount/online transitions (defaults to false) */
  disableAutoSpeedTest?: boolean;
  /** Callback triggered when any network status updates */
  onChange?: (status: NetworkStatus) => void;
  /** Callback triggered when the device comes online */
  onOnline?: () => void;
  /** Callback triggered when the device goes offline */
  onOffline?: () => void;
}

/**
 * A custom React Native hook to monitor network connectivity status, latency, and speed.
 * Uses lightweight network fetches combined with React Native's AppState transitions and web browser event listeners.
 *
 * @param options Configuration options for ping URL, timeout, polling interval, and speed test setup
 * @returns The current NetworkStatus object containing status, speed, and triggers
 */
export function useNetworkStatus(options?: UseNetworkStatusOptions): NetworkStatus {
  const pingUrl = options?.pingUrl ?? 'https://clients3.google.com/generate_204';
  const pingIntervalMs = options?.pingIntervalMs ?? 30000;
  const timeoutMs = options?.timeoutMs ?? 5000;
  const speedTestUrl = options?.speedTestUrl ?? 'https://ajax.googleapis.com/ajax/libs/jquery/3.7.1/jquery.min.js';
  const speedTestFileSizeInBytes = options?.speedTestFileSizeInBytes ?? 90000;
  const disableAutoSpeedTest = options?.disableAutoSpeedTest ?? false;

  const [status, setStatus] = useState<{
    isConnected: boolean | null;
    isInternetReachable: boolean | null;
    latencyMs: number | null;
    connectionQuality: 'poor' | 'good' | 'excellent' | null;
  }>({
    isConnected: null,
    isInternetReachable: null,
    latencyMs: null,
    connectionQuality: null,
  });

  const [isTestingSpeed, setIsTestingSpeed] = useState<boolean>(false);
  const [downloadSpeedMbps, setDownloadSpeedMbps] = useState<number | null>(null);

  const optionsRef = useRef(options);
  optionsRef.current = options;

  const getConnectionQuality = (latency: number | null): 'poor' | 'good' | 'excellent' | null => {
    if (latency === null) return null;
    if (latency < 150) return 'excellent';
    if (latency < 400) return 'good';
    return 'poor';
  };

  const runSpeedTest = useCallback(async (): Promise<number | null> => {
    setIsTestingSpeed(true);
    try {
      const startTime = Date.now();
      const response = await fetch(speedTestUrl, {
        method: 'GET',
        headers: { 'Cache-Control': 'no-cache' },
      });
      if (!response.ok) throw new Error('Speed test fetch failed');

      // Consume the body to calculate complete download duration
      await response.text();

      const durationSec = (Date.now() - startTime) / 1000;
      if (durationSec <= 0) return null;

      const fileSizeBits = speedTestFileSizeInBytes * 8;
      const speedMbps = fileSizeBits / durationSec / 1000000;
      const roundedSpeed = Math.round(speedMbps * 100) / 100;

      setDownloadSpeedMbps(roundedSpeed);
      return roundedSpeed;
    } catch (error) {
      console.warn('Network speed test failed:', error);
      return null;
    } finally {
      setIsTestingSpeed(false);
    }
  }, [speedTestUrl, speedTestFileSizeInBytes]);

  const returnedStatus: NetworkStatus = {
    ...status,
    internetSpeed: downloadSpeedMbps,
    isTestingSpeed,
    runSpeedTest,
  };

  // Run speed test automatically on initial online transition
  useEffect(() => {
    if (
      status.isInternetReachable &&
      downloadSpeedMbps === null &&
      !isTestingSpeed &&
      !disableAutoSpeedTest
    ) {
      runSpeedTest();
    }
  }, [status.isInternetReachable, downloadSpeedMbps, isTestingSpeed, runSpeedTest, disableAutoSpeedTest]);

  // Handle callback triggers on network status change
  const prevIsInternetReachable = usePrevious(status.isInternetReachable);

  useEffect(() => {
    if (status.isConnected === null) return;

    optionsRef.current?.onChange?.(returnedStatus);

    if (status.isInternetReachable === true && prevIsInternetReachable === false) {
      optionsRef.current?.onOnline?.();
    } else if (status.isInternetReachable === false && prevIsInternetReachable === true) {
      optionsRef.current?.onOffline?.();
    }
  }, [
    status.isConnected,
    status.isInternetReachable,
    status.latencyMs,
    status.connectionQuality,
    downloadSpeedMbps,
    isTestingSpeed,
    prevIsInternetReachable,
  ]);

  useEffect(() => {
    let isMounted = true;
    let intervalId: ReturnType<typeof setInterval> | null = null;

    const checkConnectivity = async (): Promise<{ isReachable: boolean; latencyMs: number | null }> => {
      const startTime = Date.now();
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

        // Perform a HEAD request to save bandwidth
        const response = await fetch(pingUrl, {
          method: 'HEAD',
          signal: controller.signal,
          headers: { 'Cache-Control': 'no-cache' },
        });

        clearTimeout(timeoutId);
        const isReachable = response.ok || response.status < 400;
        const latencyMs = Date.now() - startTime;
        return { isReachable, latencyMs };
      } catch {
        return { isReachable: false, latencyMs: null };
      }
    };

    const performCheck = async (): Promise<void> => {
      const { isReachable, latencyMs } = await checkConnectivity();
      if (isMounted) {
        setStatus({
          isConnected: isReachable,
          isInternetReachable: isReachable,
          latencyMs,
          connectionQuality: getConnectionQuality(latencyMs),
        });
      }
    };

    // Initial check on mount
    performCheck();

    // Periodic polling to catch silent connectivity drops
    if (pingIntervalMs > 0) {
      intervalId = setInterval(performCheck, pingIntervalMs);
    }

    // Trigger check immediately when app transitions to active foreground state
    const appStateSubscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        performCheck();
      }
    });

    // Support for React Native Web online/offline window listeners
    const handleWebOnline = (): void => {
      if (isMounted) {
        setStatus((prev) => ({ ...prev, isConnected: true, isInternetReachable: true }));
        performCheck();
      }
    };

    const handleWebOffline = (): void => {
      if (isMounted) {
        setStatus({
          isConnected: false,
          isInternetReachable: false,
          latencyMs: null,
          connectionQuality: null,
        });
      }
    };

    const hasWindowListeners = typeof window !== 'undefined' && typeof window.addEventListener === 'function';
    if (hasWindowListeners) {
      window.addEventListener('online', handleWebOnline);
      window.addEventListener('offline', handleWebOffline);
    }

    return () => {
      isMounted = false;
      if (intervalId) {
        clearInterval(intervalId);
      }
      appStateSubscription.remove();
      if (hasWindowListeners) {
        window.removeEventListener('online', handleWebOnline);
        window.removeEventListener('offline', handleWebOffline);
      }
    };
  }, [pingUrl, pingIntervalMs, timeoutMs]);

  return returnedStatus;
}
