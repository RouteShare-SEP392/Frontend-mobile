import { useCallback, useLayoutEffect, useRef } from 'react';
import { useFocusEffect } from 'expo-router';

/** The initial query already loads the screen. On return, let the tab paint first. */
export function useTabRevisitRefresh(refresh: () => void, scope?: string) {
  const latest = useRef({ refresh, scope });
  useLayoutEffect(() => {
    latest.current = { refresh, scope };
  }, [refresh, scope]);
  const visited = useRef<{ scope?: string } | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (!visited.current || visited.current.scope !== scope) {
        visited.current = { scope };
        return;
      }
      let next: number | undefined;
      const frame = requestAnimationFrame(() => {
        next = requestAnimationFrame(() => {
          if (latest.current.scope === scope) latest.current.refresh();
        });
      });
      return () => {
        cancelAnimationFrame(frame);
        if (next !== undefined) cancelAnimationFrame(next);
      };
    }, [scope]),
  );
}
