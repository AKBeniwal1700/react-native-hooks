# @akbeniwal/react-native-hooks ⚡

A high-performance, lightweight, and type-safe collection of **16 custom React Native hooks** optimized for performance, memory-leak prevention, and smooth 60fps UX. 

---

## Key Features 🌟

*   **100% Dependency-Free & Lightweight**: No external peer dependencies like `@react-native-clipboard/clipboard` or `@react-native-community/netinfo` required.
*   **Speed & Latency Testing**: Monitor internet connection status, round-trip ping latency, quality classification, and measure download speed in Mbps on-demand.
*   **Android-Specific Back Button Hooks**: Custom hooks for back-press events and standard "Double-Tap to Exit" Toast notifications.
*   **Optimized Performance**: Internal callbacks are isolated inside `useRef` to prevent system listeners (keyboard, dimensions, back-handlers, app-states) from registering and tearing down repeatedly.
*   **TypeScript Ready**: Fully typed out-of-the-box with auto-generated declaration maps.
*   **Cross-Platform**: Support for Android, iOS, and React Native Web.

---

## Installation 📦

```bash
npm install @akbeniwal/react-native-hooks
# or
yarn add @akbeniwal/react-native-hooks
```

---

## Table of Hooks 📚

| Hook | Purpose | Platform |
| :--- | :--- | :--- |
| [`useAppState`](#useappstate) | Tracks active/inactive/background app focus states with callbacks. | iOS, Android, Web |
| [`useBackHandler`](#usebackhandler) | Android physical/virtual hardware back button press. | Android |
| [`useClipboard`](#useclipboard) | Reads & writes to the system clipboard with copied feedback callback. | iOS, Android, Web |
| [`useCountdown`](#usecountdown) | Full-featured countdown timer with pause, reset, and tick callbacks. | iOS, Android, Web |
| [`useDebounce`](#usedebounce) | Debounces state values with optional change triggers. | iOS, Android, Web |
| [`useKeyboard`](#usekeyboard) | Tracks virtual keyboard display status and dynamic height. | iOS, Android |
| [`useNetworkStatus`](#usenetworkstatus) | Monitors internet connection, latency, speed test in Mbps, and offline alerts. | iOS, Android, Web |
| [`usePrevious`](#useprevious) | Accesses the value of a state/prop from the previous render. | iOS, Android, Web |
| [`useThrottle`](#usethrottle) | Throttles state update changes. | iOS, Android, Web |
| [`useToggle`](#usetoggle) | Simple state toggle with `onChange`, `onTrue`, and `onFalse` callbacks. | iOS, Android, Web |
| [`useAfterInteractions`](#useafterinteractions) | Defers execution of tasks until layout transition animations finish. | iOS, Android |
| [`useLayout`](#uselayout) | Measures dynamic sizing and screen positions of views. | iOS, Android, Web |
| [`useDoubleTapToExit`](#usedoubletaptoexit) | Prompts and exits app only on double-pressing Android back button. | Android |
| [`useDeviceOrientation`](#usedeviceorientation) | Tracks rotation and current orientation status (`PORTRAIT` / `LANDSCAPE`). | iOS, Android, Web |
| [`useInterval`](#useinterval) | Declarative version of `setInterval` (prevents stale state closures). | iOS, Android, Web |
| [`useTimeout`](#usetimeout) | Declarative version of `setTimeout` (cleans up automatically on unmount). | iOS, Android, Web |

---

## Quick Usage Reference 💡

### useAppState
```tsx
import { useAppState } from '@akbeniwal/react-native-hooks';

const appState = useAppState({
  onForeground: () => console.log('App entered foreground!'),
  onBackground: () => console.log('App entered background!'),
});
```

### useBackHandler
```tsx
import { useBackHandler } from '@akbeniwal/react-native-hooks';

useBackHandler(() => {
  // Return true to prevent default back action
  if (hasUnsavedChanges) {
    showExitAlert();
    return true; 
  }
  return false;
});
```

### useClipboard
```tsx
import { useClipboard } from '@akbeniwal/react-native-hooks';

const [clipboardData, setString] = useClipboard({
  onCopy: (text) => console.log(`Copied "${text}" to clipboard!`),
});
```

### useCountdown
```tsx
import { useCountdown } from '@akbeniwal/react-native-hooks';

const { seconds, isActive, start, pause, reset } = useCountdown({
  initialSeconds: 60,
  onExpire: () => alert('OTP expired!'),
  onTick: (secs) => console.log(`${secs} seconds remaining`),
});
```

### useDebounce
```tsx
import { useDebounce } from '@akbeniwal/react-native-hooks';

const [searchQuery, setSearchQuery] = useState('');
const debouncedQuery = useDebounce(searchQuery, 500, (value) => {
  fetchSearchResults(value);
});
```

### useKeyboard
```tsx
import { useKeyboard } from '@akbeniwal/react-native-hooks';

const { keyboardShown, keyboardHeight } = useKeyboard({
  onShow: (height) => console.log(`Keyboard visible with height: ${height}`),
  onHide: () => console.log('Keyboard hidden'),
});
```

### useNetworkStatus
```tsx
import { useNetworkStatus } from '@akbeniwal/react-native-hooks';

const { 
  isConnected, 
  isInternetReachable, 
  latencyMs, 
  connectionQuality, 
  internetSpeed, 
  isTestingSpeed, 
  runSpeedTest 
} = useNetworkStatus({
  pingIntervalMs: 30000, // Ping Google every 30 seconds
  onOnline: () => console.log('Back online! syncing database...'),
  onOffline: () => console.log('Network connection lost!'),
});
```

### usePrevious
```tsx
import { usePrevious } from '@akbeniwal/react-native-hooks';

const [count, setCount] = useState(0);
const prevCount = usePrevious(count); // returns count from previous render
```

### useThrottle
```tsx
import { useThrottle } from '@akbeniwal/react-native-hooks';

const throttledScrollY = useThrottle(scrollY, 100);
```

### useToggle
```tsx
import { useToggle } from '@akbeniwal/react-native-hooks';

const [isModalOpen, toggleModal] = useToggle(false, {
  onTrue: () => console.log('Modal Opened'),
  onFalse: () => console.log('Modal Closed'),
});
```

### useAfterInteractions
```tsx
import { useAfterInteractions } from '@akbeniwal/react-native-hooks';

const interactionsFinished = useAfterInteractions(() => {
  loadExpensiveChartData();
});
```

### useLayout
```tsx
import { useLayout } from '@akbeniwal/react-native-hooks';
import { View } from 'react-native';

const [layout, onLayout] = useLayout({
  onChange: (metrics) => console.log('New layout:', metrics),
});

return <View onLayout={onLayout} />;
```

### useDoubleTapToExit
```tsx
import { useDoubleTapToExit } from '@akbeniwal/react-native-hooks';

// Setup on Android
useDoubleTapToExit('Press back button again to exit the app.');
```

### useDeviceOrientation
```tsx
import { useDeviceOrientation } from '@akbeniwal/react-native-hooks';

const orientation = useDeviceOrientation((currentOrientation) => {
  console.log('Orientation changed to:', currentOrientation);
});
```

### useInterval
```tsx
import { useInterval } from '@akbeniwal/react-native-hooks';

useInterval(() => {
  // Increments or processes state safely without stale closures
  tickCounter();
}, isPaused ? null : 1000);
```

### useTimeout
```tsx
import { useTimeout } from '@akbeniwal/react-native-hooks';

useTimeout(() => {
  dismissBanner();
}, 5000);
```

## Author 👤

**Abhishek Beniwal**
- GitHub: [@AKBeniwal1700](https://github.com/AKBeniwal1700)

---

## License 📄

This project is licensed under the MIT License.
