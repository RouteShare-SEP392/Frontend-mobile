import { useState } from 'react';
import { gql } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import type { RepeatPreference } from '@/components/booking/repeat-passenger-action';

const REPEAT_PASSENGERS_QUERY = gql`
  query RepeatPassengers($after: ID) {
    repeatPassengers(after: $after) {
      maxPercent
      nextCursor
      recent {
        passengerId
        bookingId
        name
        avatarUrl
        latestRideAt
        sharedRideCount
      }
      items {
        passengerId
        discountPercent
        active
        name
        avatarUrl
        bookingId
        latestRideAt
        sharedRideCount
      }
    }
  }
`;

export type RecentPassenger = {
  passengerId: string;
  name: string;
  bookingId: string;
  latestRideAt: string;
  sharedRideCount: number;
  avatarUrl?: string | null;
};

export type RepeatPassengerRow = RecentPassenger & RepeatPreference;

type RepeatPassengersResult = {
  repeatPassengers: {
    maxPercent: number;
    nextCursor: string | null;
    items: RepeatPassengerRow[];
    recent: RecentPassenger[];
  };
};

/** Manages paginated repeat-passenger preferences for the current driver. */
export function useRepeatPassengers() {
  const [paging, setPaging] = useState(false);
  const [pageError, setPageError] = useState(false);
  const { data, loading, error, fetchMore, refetch } = useQuery<RepeatPassengersResult>(
    REPEAT_PASSENGERS_QUERY,
    { fetchPolicy: 'network-only' },
  );
  const page = data?.repeatPassengers;

  const loadMore = async () => {
    if (paging || !page?.nextCursor) return;
    setPaging(true);
    setPageError(false);
    try {
      await fetchMore({
        variables: { after: page.nextCursor },
        updateQuery: (previous, { fetchMoreResult }) =>
          fetchMoreResult
            ? {
                repeatPassengers: {
                  ...fetchMoreResult.repeatPassengers,
                  recent: previous.repeatPassengers.recent,
                  items: [
                    ...previous.repeatPassengers.items,
                    ...fetchMoreResult.repeatPassengers.items,
                  ],
                },
              }
            : previous,
      });
    } catch {
      setPageError(true);
    } finally {
      setPaging(false);
    }
  };

  return {
    page,
    loading,
    error,
    paging,
    pageError,
    loadMore,
    refresh: () => refetch().catch(() => undefined),
  };
}
