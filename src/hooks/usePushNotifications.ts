import { ACTIVE_TRIP_QUERY } from '@/graphql/queries/active-trip.queries';
import { useEffect, useRef, useState } from 'react';
import { Alert, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { FARE_UPDATED_NOTIFICATION_TITLE } from '@/lib/fare-breakdown';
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
  SEND_TEST_NOTIFICATION,
} from '@/graphql/mutations/notification.mutations';
import { BOOKING_QUERY } from '@/graphql/queries/booking.queries';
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
  const [sendTestNotificationMutation, { loading: isSendingTest }] = useMutation<{
    sendTestNotification: boolean;
  }>(SEND_TEST_NOTIFICATION);

  const notificationListener = useRef<SubscriptionLike | null>(null);
  const responseListener = useRef<SubscriptionLike | null>(null);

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
      try {
        if (
          typeof data?.recurringEnrollmentId === 'string' ||
          typeof data?.recurringManagementId === 'string' ||
          typeof data?.recurringTemplateId === 'string'
        ) {
          router.push('/notifications');
          return;
        }
        if (
          response.notification.request.content.title === FARE_UPDATED_NOTIFICATION_TITLE &&
          (typeof data?.bookingId === 'string' || typeof data?.tripId === 'string')
        ) {
          router.push({
            pathname: '/fare-breakdown',
            params:
              typeof data?.bookingId === 'string'
                ? { bookingId: data.bookingId }
                : { tripId: data?.tripId as string },
          });
        } else if (typeof data?.bookingId === 'string') {
          const bookingResult = await client.query<{ booking: { tripId: string; status: string } }>(
            {
              query: BOOKING_QUERY,
              variables: { id: data.bookingId },
              fetchPolicy: 'network-only',
            },
          );
          if (bookingResult.data?.booking.status === 'CONFIRMED') {
            try {
              const active = await client.query({
                query: ACTIVE_TRIP_QUERY,
                variables: { tripId: bookingResult.data.booking.tripId, bookingId: data.bookingId },
                fetchPolicy: 'no-cache',
              });
              if (active.data) {
                router.push({
                  pathname: '/active-trip',
                  params: { tripId: bookingResult.data.booking.tripId, bookingId: data.bookingId },
                });
                return;
              }
            } catch {
              /* Booking detail remains available when trip is not active. */
            }
          }
          router.push({ pathname: '/booking/[id]', params: { id: data.bookingId } });
        } else if (typeof data?.tripId === 'string') {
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
  }, [router, client, isAuthenticated, listen]);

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

  // 4. Bắn thử nghiệm thông báo Push Notification
  const sendTestNotification = async (title?: string, body?: string) => {
    try {
      const res = await sendTestNotificationMutation({
        variables: {
          title: title || 'RouteShare: Thông báo thử nghiệm 🔔',
          body:
            body || 'Firebase Cloud Messaging đã được kết nối thành công tới thiết bị của bạn! 🚗',
        },
      });
      return { success: !!res.data?.sendTestNotification };
    } catch (err: any) {
      console.warn('⚠️ Lỗi khi gửi thông báo thử nghiệm:', err?.message);
      return { success: false, error: err?.message };
    }
  };

  return {
    pushToken,
    unregisterToken,
    sendTestNotification,
    isSendingTest,
    openNotificationSettings: () => promptEnableNotifications(true),
  };
}
