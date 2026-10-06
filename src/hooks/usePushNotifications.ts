import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useMutation } from '@apollo/client/react';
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

export function usePushNotifications() {
  const router = useRouter();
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
      if (!isAuthenticated || !user?.id) {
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
        console.log('✅ Đã đăng ký Device Push Token với RouteShare Backend.');
      } catch (err: any) {
        console.warn('⚠️ Lỗi khi gửi Push Token lên Backend:', err?.message);
      }
    }

    registerDeviceToken();

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, user?.id, registerTokenMutation]);

  // 2. Lắng nghe thông báo khi đang mở app và khi người dùng bấm vào thông báo
  useEffect(() => {
    if (!Notifications) return;

    // Nhận thông báo khi đang ở trong app (Foreground)
    notificationListener.current = Notifications.addNotificationReceivedListener((notification) => {
      console.log('🔔 Nhận thông báo mới:', notification.request.content.title);
    });

    // Người dùng bấm vào banner thông báo (Notification Response / Deep-link)
    responseListener.current = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data;
      console.log('👉 Người dùng bấm vào thông báo với data:', data);

      if (data?.tripId) {
        router.push(`/trips/${data.tripId}` as any);
      } else if (data?.url) {
        router.push(data.url as any);
      }
    });

    return () => {
      if (notificationListener.current) {
        notificationListener.current.remove();
      }
      if (responseListener.current) {
        responseListener.current.remove();
      }
    };
  }, [router]);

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
