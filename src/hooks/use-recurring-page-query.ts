import { useRef, useState } from 'react';
import { useQuery } from '@apollo/client/react';
import type { DocumentNode } from 'graphql';
import type { CursorPage } from '@/types/booking-api';
export function useRecurringPageQuery<T extends { id: string }>(
  document: DocumentNode,
  field: string,
  variables: Record<string, unknown>,
  skip = false,
) {
  const query = useQuery<Record<string, CursorPage<T>>>(document, {
    variables: { first: 20, ...variables },
    skip,
    fetchPolicy: 'no-cache',
  });
  const [moreError, setMoreError] = useState<string | null>(null),
    [loadingMore, setLoadingMore] = useState(false),
    paging = useRef(false);
  const page = query.data?.[field];
  const loadMore = async () => {
    if (paging.current || !page?.hasNextPage || !page.endCursor) return;
    paging.current = true;
    setLoadingMore(true);
    setMoreError(null);
    try {
      await query.fetchMore({
        variables: { ...variables, first: 20, after: page.endCursor },
        updateQuery: (previous, { fetchMoreResult }) => {
          if (!fetchMoreResult?.[field]) return previous;
          const next = fetchMoreResult[field],
            known = previous[field]?.items ?? [];
          return {
            ...previous,
            [field]: {
              ...next,
              items: [
                ...new Map([...known, ...next.items].map((item) => [item.id, item])).values(),
              ],
            },
          };
        },
      });
    } catch {
      setMoreError('Chưa tải thêm được lịch. Hãy thử lại.');
    } finally {
      paging.current = false;
      setLoadingMore(false);
    }
  };
  return { ...query, page, loadMore, moreError, loadingMore };
}
