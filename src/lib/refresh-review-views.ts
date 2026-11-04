import type { ApolloClient } from '@apollo/client';

/** Refresh only mounted queries; a failed refresh must not turn a saved review into a failed submit. */
export async function refreshReviewViews(client: ApolloClient): Promise<void> {
  await client
    .refetchQueries({
      include: 'active',
      onQueryUpdated: (query) =>
        [
          'Me',
          'MyReviews',
          'TripDetail',
          'SearchTrips',
          'BookingReviewState',
          'MyReviewInvitations',
        ].includes(query.queryName ?? '')
          ? query.refetch()
          : false,
    })
    .catch(() => {});
}
