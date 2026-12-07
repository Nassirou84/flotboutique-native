import NetInfo from '@react-native-community/netinfo';
import { focusManager, onlineManager } from '@tanstack/react-query';
import { AppState, Platform, type AppStateStatus } from 'react-native';

/**
 * React Query ships configured for the browser: it checks `navigator.onLine` (always true on
 * native) and refetches on the `visibilitychange` event (which never fires here). Without this,
 * queries never pause while offline and never refresh when the app comes back to the foreground.
 * Call once, at app start.
 */
export function setupReactQueryForNative() {
  onlineManager.setEventListener((setOnline) => NetInfo.addEventListener((state) => setOnline(!!state.isConnected)));

  const onAppStateChange = (status: AppStateStatus) => {
    if (Platform.OS !== 'web') focusManager.setFocused(status === 'active');
  };
  const subscription = AppState.addEventListener('change', onAppStateChange);
  return () => subscription.remove();
}
