import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';
export function useRecurringRefresh(refresh: () => Promise<unknown>) {
  const current = useRef(refresh);
  useEffect(() => {
    current.current = refresh;
  }, [refresh]);
  const focusedOnce = useRef(false);
  useFocusEffect(
    useCallback(() => {
      if (focusedOnce.current) void current.current().catch(() => {});
      focusedOnce.current = true;
    }, []),
  );
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void current.current().catch(() => {});
    });
    return () => subscription.remove();
  }, []);
}
