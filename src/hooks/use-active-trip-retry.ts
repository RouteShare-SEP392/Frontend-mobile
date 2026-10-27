import { useEffect, useRef } from 'react';
import { CombinedGraphQLErrors } from '@apollo/client/errors';
const DELAYS = [2000, 5000, 10000];
export function isRetryableActiveTripError(error: unknown): boolean {
  if (!error) return false;
  if (!CombinedGraphQLErrors.is(error)) return true;
  const codes = error.errors.map((e) => String(e.extensions?.code));
  if (codes.some((c) => ['NOT_FOUND', 'FORBIDDEN', 'UNAUTHENTICATED'].includes(c))) return false;
  return codes.some((c) => ['SERVICE_UNAVAILABLE', 'INTERNAL_SERVER_ERROR'].includes(c));
}
/** Bounded foreground recovery; never retry a revoked view or poll an empty list. */
export function useActiveTripRetry(
  enabled: boolean,
  loading: boolean,
  error: unknown,
  refetch: () => Promise<unknown>,
) {
  const attempts = useRef(0);
  const retryable = isRetryableActiveTripError(error);
  useEffect(() => {
    if (!enabled || (!loading && !error)) attempts.current = 0;
  }, [enabled, loading, error]);
  useEffect(() => {
    if (!enabled || !retryable) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      if (stopped || attempts.current >= DELAYS.length) return;
      timer = setTimeout(async () => {
        attempts.current++;
        try {
          await refetch();
        } catch {
          schedule();
        }
      }, DELAYS[attempts.current]);
    };
    schedule();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [enabled, retryable, refetch]);
  return retryable;
}
