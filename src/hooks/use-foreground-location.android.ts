import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import { foregroundLocation, type LocationSnapshot } from '@/lib/foreground-location.android';

const INACTIVE: LocationSnapshot = {
  position: null,
  status: 'idle',
  errorMessage: null,
  canAskAgain: true,
};
export function useForegroundLocation({
  enabled,
  requestOnEntry = false,
}: {
  enabled: boolean;
  requestOnEntry?: boolean;
}) {
  const android = Platform.OS === 'android';
  const subscribe = useCallback(
    (listener: () => void) =>
      android && enabled ? foregroundLocation.subscribe(listener) : () => {},
    [android, enabled],
  );
  const getSnapshot = useCallback(
    () => (android && enabled ? foregroundLocation.getSnapshot() : INACTIVE),
    [android, enabled],
  );
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => INACTIVE);
  useEffect(() => {
    if (!android) return;
    if (enabled) return foregroundLocation.acquire(requestOnEntry);
    if (requestOnEntry) {
      let current = true;
      void foregroundLocation.requestPermission(() => current);
      return () => {
        current = false;
      };
    }
  }, [android, enabled, requestOnEntry]);
  return {
    ...(android && enabled ? snapshot : INACTIVE),
    requestLocation: foregroundLocation.requestPosition,
  };
}
