import { useMemo } from 'react';
import { estimateFare } from '@/lib/cost-estimate';
import { useTripSearchStore } from '@/stores/use-search-store';

/** System fare estimate for the current search route — recomputed only when a point changes. */
export function useFareEstimate() {
  const origin = useTripSearchStore((state) => state.origin);
  const destination = useTripSearchStore((state) => state.destination);
  return useMemo(() => estimateFare(origin, destination), [origin, destination]);
}
