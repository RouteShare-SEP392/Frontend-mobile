import { useEffect, useRef, useState } from 'react';
import { useApolloClient } from '@apollo/client/react';
import { useRouter } from 'expo-router';
import { JOURNEY_MUTATIONS } from '@/graphql/mutations/journey.mutations';
import { TRIP_DETAIL_QUERY } from '@/graphql/queries/trip.queries';
import { journeyError } from '@/lib/journey-errors';
/** Owned by the screen, so replacing the next-stop child cannot lose navigation. */
export function useTripCompletion(tripId: string) {
  const client = useApolloClient();
  const router = useRouter();
  const mounted = useRef(true);
  const lock = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const complete = async () => {
    if (lock.current) return;
    lock.current = true;
    setPending(true);
    setError(null);
    try {
      try {
        await client.mutate({ mutation: JOURNEY_MUTATIONS.COMPLETE, variables: { tripId } });
      } catch (cause) {
        // A lost response does not mean the committed operation failed.
        const state = await client
          .query<{ tripDetail: { status: string } }>({
            query: TRIP_DETAIL_QUERY,
            variables: { id: tripId },
            fetchPolicy: 'no-cache',
          })
          .catch(() => null);
        if (state?.data?.tripDetail?.status !== 'COMPLETED') throw cause;
      }
      if (mounted.current) router.replace({ pathname: '/trip-reviews', params: { tripId } });
    } catch (cause) {
      if (mounted.current) setError(journeyError(cause));
      throw cause;
    } finally {
      lock.current = false;
      if (mounted.current) setPending(false);
    }
  };
  return { complete, pending, error };
}
