import { useRef, useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { MY_REVIEWS } from '@/graphql/queries/review.queries';
import { useScreenVisible } from '@/hooks/use-screen-visible';
import type { SubmittedReview } from '@/types/review';
import type { CursorPage } from '@/types/booking-api';
import { appendPage } from '@/lib/booking-pagination';

/** Submitted reviews (optionally for one booking) with pull-to-refresh and cursor paging. */
export function useMyReviews(bookingId?: string) {
  const visible = useScreenVisible();
  const query = useQuery<{ myReviews: CursorPage<SubmittedReview> }>(MY_REVIEWS, {
    variables: { first: 20, bookingId },
    skip: !visible,
    fetchPolicy: 'no-cache',
  });
  const page = query.data?.myReviews;
  // One refresh/fetchMore at a time: a second request would race the cursor.
  const moreLock = useRef(false);
  const [moreBusy, setMoreBusy] = useState(false);
  const [moreError, setMoreError] = useState(false);

  const refresh = async () => {
    if (!visible || moreLock.current || query.loading) return;
    moreLock.current = true;
    setMoreError(false);
    try {
      await query.refetch();
    } catch {
      /* Query error is rendered by the screen. */
    } finally {
      moreLock.current = false;
    }
  };

  const loadMore = async () => {
    if (!visible || query.loading || !page?.hasNextPage || !page.endCursor || moreLock.current)
      return;
    moreLock.current = true;
    setMoreBusy(true);
    setMoreError(false);
    try {
      await query.fetchMore({
        variables: { after: page.endCursor },
        updateQuery: (previous, { fetchMoreResult }) =>
          fetchMoreResult
            ? { myReviews: appendPage(previous.myReviews, fetchMoreResult.myReviews) }
            : previous,
      });
    } catch {
      setMoreError(true);
    } finally {
      moreLock.current = false;
      setMoreBusy(false);
    }
  };

  return {
    page,
    loading: query.loading,
    error: query.error,
    refresh,
    loadMore,
    moreBusy,
    moreError,
  };
}
