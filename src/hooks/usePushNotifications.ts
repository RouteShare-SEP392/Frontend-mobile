import {
  beginChatSession,
  clearChatBanner,
  dispatchForegroundChat,
  isChatNotification,
  parseChatPush,
} from '@/features/booking-chat/chat-notification-state';
import { ACTIVE_TRIP_QUERY } from '@/graphql/queries/active-trip.queries';
import { useEffect, useRef, useState } from 'react';
import { Alert, AppState, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { DRIVER_KYC_REFETCH_QUERIES } from '@/hooks/use-driver-kyc';
import { isDocumentReviewNotice } from '@/lib/document-review-notice';
import { FARE_UPDATED_NOTIFICATION_TITLE } from '@/lib/fare-breakdown';
import { resolveBookingNotificationTarget } from '@/lib/notification-navigation';
import { useApolloClient, useMutation } from '@apollo/client/react';
import { useAuth } from '@/context/auth.context';
import {
  getDevicePushToken,
  promptEnableNotifications,
  isExpoGoAndroid,
} from '@/lib/notifications';
import {
  REGISTER_PUSH_TOKEN,
  UNREGISTER_PUSH_TOKEN,
} from '@/graphql/mutations/notification.mutations';
import { TRIP_DETAIL_QUERY } from '@/graphql/queries/trip.queries';

let Notifications: typeof import('expo-notifications') | null = null;
if (!isExpoGoAndroid) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    Notifications = require('expo-notifications');
  } catch (err: any) {
    console.warn('⚠️ [usePushNotifications] Không thể tải expo-notifications:', err?.message);
  }
}

interface SubscriptionLike {
  remove: () => void;
}

let lastHandledResponseId: string | null = null;

export function usePushNotifications({ listen = true }: { listen?: boolean } = {}) {
  const router = useRouter();
  const client = useApolloClient();
  const { user, isAuthenticated } = useAuth();
  const [pushToken, setPushToken] = useState<string | null>(null);

  const [registerTokenMutation] = useMutation(REGISTER_PUSH_TOKEN);
  const [unregisterTokenMutation] = useMutation(UNREGISTER_PUSH_TOKEN);

  const notificationListener = useRef<SubscriptionLike | null>(null);
  const responseListener = useRef<SubscriptionLike | null>(null);

  useEffect(() => {
    if (!listen) return;
    beginChatSession(isAuthenticated ? (user?.id ?? null) : null);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') clearChatBanner();
    });
    return () => {
      subscription.remove();
      beginChatSession(null);
    };
  }, [isAuthenticated, user?.id, listen]);

  // 1. Tự động lấy token và đăng ký lên Server khi người dùng đã đăng nhập
  useEffect(() => {
    let isMounted = true;

    async function registerDeviceToken() {
      if (!listen || !isAuthenticated || !user?.id) {
        return;
      }

      const token = await getDevicePushToken({ promptIfDenied: true });
      if (!token || !isMounted) {
        return;
      }

      setPushToken(token);

      try {
        await registerTokenMutation({
          variables: {
            token,
            deviceType: Platform.OS,
          },
        });
      } catch (err: any) {
        console.warn('⚠️ Lỗi khi gửi Push Token lên Backend:', err?.message);
      }
    }

    registerDeviceToken();

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, user?.id, registerTokenMutation, listen]);

  // 2. Lắng nghe thông báo khi đang mở app và khi người dùng bấm vào thông báo
  useEffect(() => {
    if (!Notifications || !listen || !isAuthenticated) return;

    const handleResponse = async (response: import('expo-notifications').NotificationResponse) => {
      const responseId = response.notification.request.identifier;
      if (responseId === lastHandledResponseId) return;
      lastHandledResponseId = responseId;
      const data = response.notification.request.content.data;
      if (isChatNotification(data) && data?.recipientId !== user?.id) return;

      try {
        if (
          data?.notificationType === 'conduct.passenger' ||
          data?.notificationType === 'conduct.driver'
        ) {
          router.push({
            pathname: '/conduct-history',
            params: { role: data.notificationType === 'conduct.driver' ? 'DRIVER' : 'PASSENGER' },
          });
          return;
        }
        if (isDocumentReviewNotice(data?.notificationType)) {
          router.push('/driver-onboarding');
          return;
        }
        if (typeof data?.supportCaseId === 'string') {
          router.push({ pathname: '/support-cases', params: { id: data.supportCaseId } });
          return;
        }
        if (
          data?.notificationType === 'enrollment.chat.message' &&
          typeof data.recurringEnrollmentId === 'string'
        ) {
          router.push({
            pathname: '/booking-chat',
            params: { enrollmentId: data.recurringEnrollmentId },
          });
          return;
        }
        if (
          typeof data?.recurringEnrollmentId === 'string' ||
          typeof data?.recurringManagementId === 'string' ||
          typeof data?.recurringTemplateId === 'string'
        ) {
          router.push('/notifications');
          return;
        }
        if (
          data?.notificationType === 'booking.chat.message' &&
          typeof data.bookingId === 'string'
        ) {
          router.push({ pathname: '/booking-chat', params: { bookingId: data.bookingId } });
          return;
        }
        const isFareNotice =
          response.notification.request.content.title === FARE_UPDATED_NOTIFICATION_TITLE;
        if (typeof data?.bookingId === 'string') {
          const target = await resolveBookingNotificationTarget({
            client,
            bookingId: data.bookingId,
            currentUserId: user?.id,
            fare: isFareNotice,
            checkActiveTrip: true,
            fetchPolicy: 'network-only',
          });
          router.push(target);
        } else if (typeof data?.tripId === 'string') {
          if (isFareNotice) {
            router.push({ pathname: '/fare-breakdown', params: { tripId: data.tripId } });
            return;
          }
          const tripResult = await client.query<{ tripDetail: { status: string } }>({
            query: TRIP_DETAIL_QUERY,
            variables: { id: data.tripId },
            fetchPolicy: 'network-only',
          });
          if (tripResult.data?.tripDetail.status === 'IN_PROGRESS') {
            await client.query({
              query: ACTIVE_TRIP_QUERY,
              variables: { tripId: data.tripId },
              fetchPolicy: 'no-cache',
            });
            router.push({ pathname: '/active-trip', params: { tripId: data.tripId } });
          } else router.push({ pathname: '/published-trip-detail', params: { id: data.tripId } });
        } else router.push('/notifications');
      } catch {
        Alert.alert(
          'Không mở được thông báo',
          'Nội dung này không còn truy cập được từ tài khoản hiện tại.',
        );
        router.push('/notifications');
      }
    };

    // Nhận thông báo khi đang ở trong app (Foreground)
    notificationListener.current = Notifications.addNotificationReceivedListener((notification) => {
      const data = notification?.request.content.data;
      if (data && isChatNotification(data)) {
        const event = parseChatPush(data);
        if (event && user?.id && AppState.currentState === 'active')
          dispatchForegroundChat(user.id, event);
        return;
      }

      const tripChanged = typeof data?.tripId === 'string' || typeof data?.bookingId === 'string';
      const recurringChanged =
        typeof data?.recurringManagementId === 'string' ||
        typeof data?.recurringTemplateId === 'string' ||
        typeof data?.recurringEnrollmentId === 'string';
      void client
        .refetchQueries({
          include: 'active',
          onQueryUpdated: (query) =>
            query.queryName === 'MyNotifications' ||
            (typeof data?.supportCaseId === 'string' &&
              ['MySupportCases', 'MySupportCase'].includes(query.queryName ?? '')) ||
            (isDocumentReviewNotice(data?.notificationType) &&
              DRIVER_KYC_REFETCH_QUERIES.includes(query.queryName ?? '')) ||
            (recurringChanged &&
              [
                'RecurringSchedule',
                'RecurringTemplates',
                'PreviewRecurringBatch',
                'RecurringEnrollment',
                'MyRecurringEnrollments',
                'DriverRecurringEnrollments',
                'RecurringEnrollmentOccurrences',
                'RecurringEnrollmentExceptions',
              ].includes(query.queryName ?? '')) ||
            (tripChanged &&
              [
                'MyActiveTrips',
                'TripDetail',
                'MyPublishedTrips',
                'MyUpcomingBookings',
                'MyBookings',
                'ActiveTrip',
                'MyReviewInvitations',
                'Booking',
                'DriverTripBookings',
                'DriverTripSummary',
                'EarlyDropoffQuote',
              ].includes(query.queryName ?? ''))
              ? query.refetch()
              : false,
        })
        .catch(() => {});
    });

    // Người dùng bấm vào banner thông báo (Notification Response / Deep-link)
    responseListener.current = Notifications.addNotificationResponseReceivedListener((response) => {
      void handleResponse(response);
    });
    void Notifications.getLastNotificationResponseAsync()
      .then((response) => {
        if (response) void handleResponse(response);
      })
      .catch(() => {});

    return () => {
      if (notificationListener.current) {
        notificationListener.current.remove();
      }
      if (responseListener.current) {
        responseListener.current.remove();
      }
    };
  }, [router, client, isAuthenticated, user?.id, listen]);

  // 3. Hàm hủy đăng ký token khi đăng xuất
  const unregisterToken = async () => {
    if (pushToken) {
      try {
        await unregisterTokenMutation({
          variables: { token: pushToken },
        });
        setPushToken(null);
      } catch (err: any) {
        console.warn('⚠️ Không thể hủy đăng ký push token:', err?.message);
      }
    }
  };

  return {
    pushToken,
    unregisterToken,
    openNotificationSettings: () => promptEnableNotifications(true),
  };
}
