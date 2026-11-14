import { useCallback, useRef } from 'react';
import { useFocusEffect } from 'expo-router';
import { useQuery } from '@apollo/client/react';
import { RECURRING_TEMPLATES, type RecurringTemplate } from '@/graphql/recurring/recurring-trips';

/** The driver's recurring templates; refetched whenever the screen regains focus. */
export function useRecurringTemplates() {
  const { data, loading, error, refetch } = useQuery<{
    myRecurringTripTemplates: RecurringTemplate[];
  }>(RECURRING_TEMPLATES, { fetchPolicy: 'cache-and-network' });

  // Skip the first focus: the query above is already loading.
  const focusedOnce = useRef(false);
  useFocusEffect(
    useCallback(() => {
      if (focusedOnce.current) void refetch().catch(() => {});
      focusedOnce.current = true;
    }, [refetch]),
  );

  return { templates: data?.myRecurringTripTemplates, loading, error, refetch };
}
