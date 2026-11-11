import { useEffect } from 'react';
import { Platform } from 'react-native';
import * as WebBrowser from 'expo-web-browser';

/** Warms up Android Custom Tabs so the OAuth browser opens without a cold-start delay. */
export function useWarmUpBrowser() {
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    // Best-effort only: both reject with "The current activity is no longer available"
    // when the screen mounts/unmounts while the Activity is gone (reload, background, login redirect).
    WebBrowser.warmUpAsync().catch(() => {});
    return () => {
      WebBrowser.coolDownAsync().catch(() => {});
    };
  }, []);
}
