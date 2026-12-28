import { NetworkStatus } from '@apollo/client';
import { useApolloClient, useMutation, useQuery } from '@apollo/client/react';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { useOptionalAuth } from '@/context/auth.context';
import {
  MY_NOTIFICATIONS_QUERY,
  MARK_NOTIFICATION_READ_MUTATION,
} from '@/graphql/queries/notification.queries';
import { isDocumentReviewNotice } from '@/lib/document-review-notice';
import { appendPage } from '@/lib/booking-pagination';
import { FARE_UPDATED_NOTIFICATION_TITLE } from '@/lib/fare-breakdown';
import { resolveBookingNotificationTarget } from '@/lib/notification-navigation';
import type { InboxItem, InboxPage } from '@/types/notification-inbox';

export function useNotificationInbox() {
  const router = useRouter();
  const client = useApolloClient();
  const auth = useOptionalAuth();
  const query = useQuery<{ myNotifications: InboxPage }>(MY_NOTIFICATIONS_QUERY, {
    variables: { first: 20 },
    fetchPolicy: 'cache-and-network',
    notifyOnNetworkStatusChange: true,
  });
  const [markRead] = useMutation<{ markNotificationRead: InboxItem }>(
    MARK_NOTIFICATION_READ_MUTATION,
  );
  const [selected, setSelected] = useState<InboxItem | null>(null);
  // When the open notification was tapped; decides whether its reminder has expired.
  const [openedAt, setOpenedAt] = useState(0);
  const selectedRef = useRef<InboxItem | null>(null);
  const [readError, setReadError] = useState<string | null>(null);
  const [moreError, setMoreError] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const paging = useRef(false),
    refreshing = useRef(false);
  const marking = useRef(new Set<string>()),
    focusedOnce = useRef(false);
  const page = query.data?.myNotifications;
  const { refetch } = query;
  const refresh = useCallback(async () => {
    if (paging.current || refreshing.current) return;
    refreshing.current = true;
    setMoreError(null);
    try {
      await refetch();
    } catch {
      /* Keep cached rows; the query exposes a retry. */
    } finally {
      refreshing.current = false;
    }
  }, [refetch]);
  useFocusEffect(
    useCallback(() => {
      if (focusedOnce.current) void refresh();
      focusedOnce.current = true;
    }, [refresh]),
  );
  async function read(item: InboxItem) {
    if (item.readAt || marking.current.has(item.id)) return;
    marking.current.add(item.id);
    try {
      const response = await markRead({ variables: { id: item.id } });
      const updated = response.data?.markNotificationRead;
      if (!updated) throw new Error();
      if (selectedRef.current?.id === item.id) {
        selectedRef.current = updated;
        setSelected(updated);
        setReadError(null);
      }
    } catch {
      if (selectedRef.current?.id === item.id)
        setReadError('Chưa đánh dấu đã đọc được. Bạn vẫn có thể xem nội dung.');
    } finally {
      marking.current.delete(item.id);
    }
  }
  const open = (item: InboxItem) => {
    selectedRef.current = item;
    setSelected(item);
    setOpenedAt(Date.now());
    setReadError(null);
    void read(item);
  };
  const close = () => {
    selectedRef.current = null;
    setSelected(null);
    setReadError(null);
  };
  const openSubject = async () => {
    const item = selectedRef.current;
    if (!item) return;
    const fare = item.title === FARE_UPDATED_NOTIFICATION_TITLE;
    close();
    if (
      item.notificationType?.startsWith('wallet.') &&
      (!item.bookingId || item.notificationType === 'wallet.booking_settled')
    ) {
      router.push('/wallet-detail');
      return;
    }
    if (
      item.notificationType === 'conduct.passenger' ||
      item.notificationType === 'conduct.driver'
    ) {
      router.push({
        pathname: '/conduct-history',
        params: { role: item.notificationType === 'conduct.driver' ? 'DRIVER' : 'PASSENGER' },
      });
      return;
    }
    if (isDocumentReviewNotice(item.notificationType)) {
      router.push('/driver-onboarding');
      return;
    }
    if (item.notificationType === 'enrollment.chat.message' && item.recurringEnrollmentId) {
      router.push({
        pathname: '/booking-chat',
        params: { enrollmentId: item.recurringEnrollmentId },
      });
      return;
    }
    if (item.notificationType === 'booking.chat.message' && item.bookingId) {
      router.push({ pathname: '/booking-chat', params: { bookingId: item.bookingId } });
      return;
    }
    if (item.supportCaseId)
      router.push({ pathname: '/support-cases', params: { id: item.supportCaseId } });
    else if (item.recurringEnrollmentId)
      router.push({
        pathname: '/recurring-enrollment',
        params: { enrollmentId: item.recurringEnrollmentId },
      });
    else if (item.recurringManagementId) router.push('/recurring-trips');
    else if (item.recurringTemplateId)
      router.push({
        pathname: '/recurring-trips',
        params: { templateId: item.recurringTemplateId },
      });
    else if (item.bookingId) {
      const target = await resolveBookingNotificationTarget({
        client,
        bookingId: item.bookingId,
        currentUserId: auth?.user?.id,
        fare,
      });
      router.push(target);
    } else if (item.tripId)
      router.push(
        fare
          ? { pathname: '/fare-breakdown', params: { tripId: item.tripId } }
          : { pathname: '/published-trip-detail', params: { id: item.tripId } },
      );
  };
  async function loadMore() {
    if (
      paging.current ||
      refreshing.current ||
      query.loading ||
      !page?.hasNextPage ||
      !page.endCursor
    )
      return;
    paging.current = true;
    setLoadingMore(true);
    setMoreError(null);
    try {
      await query.fetchMore({
        variables: { first: 20, after: page.endCursor },
        updateQuery: (previous, { fetchMoreResult }) =>
          fetchMoreResult
            ? {
                myNotifications: appendPage(
                  previous.myNotifications,
                  fetchMoreResult.myNotifications,
                ),
              }
            : previous,
      });
    } catch {
      setMoreError('Chưa tải thêm được thông báo. Chạm để thử lại.');
    } finally {
      paging.current = false;
      setLoadingMore(false);
    }
  }
  return {
    page,
    selected,
    openedAt,
    open,
    close,
    openSubject,
    readError,
    retryRead: () => {
      if (selectedRef.current) void read(selectedRef.current);
    },
    refresh,
    loadMore,
    loadingMore,
    moreError,
    error: query.error,
    initialLoading: query.loading && !page,
    refreshing: query.networkStatus === NetworkStatus.refetch,
  };
}
