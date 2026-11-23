import { useCallback, useEffect, useState } from 'react';
import { AppState, Linking, Platform } from 'react-native';
import * as Location from 'expo-location';

type Availability = 'ready' | 'permission' | 'settings' | 'gps';

export async function locationAvailability(): Promise<Availability> {
  const permission = await Location.getForegroundPermissionsAsync();
  if (!permission.granted) return permission.canAskAgain ? 'permission' : 'settings';
  return (await Location.hasServicesEnabledAsync()) ? 'ready' : 'gps';
}

export async function enableMapLocation(): Promise<boolean> {
  const status = await locationAvailability();
  if (status === 'ready') return true;
  if (status === 'permission') {
    const result = await Location.requestForegroundPermissionsAsync();
    return result.granted && (await Location.hasServicesEnabledAsync());
  }
  if (status === 'gps' && Platform.OS === 'android') {
    await Linking.sendIntent('android.settings.LOCATION_SOURCE_SETTINGS').catch(() =>
      Linking.openSettings(),
    );
  } else {
    await Linking.openSettings();
  }
  return false;
}

export function useMapLocationAvailability(enabled: boolean) {
  const [status, setStatus] = useState<Availability>();
  const markReady = useCallback(() => setStatus('ready'), []);
  useEffect(() => {
    if (!enabled) return;
    let current = true;
    let request = 0;
    const check = () => {
      const version = ++request;
      void locationAvailability()
        .then((next) => {
          if (current && version === request) setStatus(next);
        })
        .catch(() => {});
    };
    check();
    const subscription = AppState.addEventListener('change', (next) => {
      if (next === 'active') check();
    });
    return () => {
      current = false;
      subscription.remove();
    };
  }, [enabled]);
  return {
    ready: status === 'ready',
    hint:
      status === 'gps'
        ? 'Bật GPS để xem vị trí của bạn.'
        : status === 'permission' || status === 'settings'
          ? 'Cho phép vị trí để xem bạn đang ở đâu.'
          : undefined,
    markReady,
  };
}
