import { foregroundChatBehavior } from '@/features/booking-chat/chat-notification-state';
import { Alert, Linking, Platform } from 'react-native';
import { colors } from '@/theme/colors';
import * as Device from 'expo-device';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { authStorage } from './storage';

const NOTIFICATION_PROMPT_KEY = 'rs_notification_prompt_last_time';
const PROMPT_INTERVAL_MS = 24 * 60 * 60 * 1000; // 24 giờ nhắc lại 1 lần nếu vẫn bị tắt

// Expo Go trên Android không hỗ trợ push notifications từ xa từ SDK 53+
export const isExpoGoAndroid =
  Platform.OS === 'android' && Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

// Chỉ nạp expo-notifications khi không chạy trên Expo Go Android để tránh crash khởi động
let Notifications: typeof import('expo-notifications') | null = null;
if (!isExpoGoAndroid) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    Notifications = require('expo-notifications');
    // Cấu hình cách hiển thị thông báo khi ứng dụng đang mở (Foreground)
    Notifications?.setNotificationHandler({
      handleNotification: async (notification) =>
        foregroundChatBehavior(notification.request.content.data) ?? {
          shouldShowBanner: true,
          shouldShowList: true,
          shouldPlaySound: true,
          shouldSetBadge: true,
        },
    });
  } catch (err: any) {
    console.warn('⚠️ Không thể tải expo-notifications:', err?.message);
  }
}

/**
 * Hiển thị popup thân thiện hướng dẫn người dùng mở Cài đặt nếu quyền thông báo bị từ chối
 * @param force Nếu true, bỏ qua kiểm tra chu kỳ 24h (dùng khi người dùng bấm nút chủ động trong cài đặt app)
 */
export async function promptEnableNotifications(force: boolean = false): Promise<void> {
  if (Platform.OS === 'web') return;

  if (!force) {
    const lastPromptStr = await authStorage.getItem(NOTIFICATION_PROMPT_KEY);
    if (lastPromptStr) {
      const lastPromptTime = parseInt(lastPromptStr, 10);
      if (!isNaN(lastPromptTime) && Date.now() - lastPromptTime < PROMPT_INTERVAL_MS) {
        return; // Đã nhắc trong vòng 24 giờ qua, tránh làm phiền người dùng
      }
    }
  }

  await authStorage.setItem(NOTIFICATION_PROMPT_KEY, Date.now().toString());

  Alert.alert(
    'Bật thông báo để không lỡ chuyến đi 🔔',
    'RouteShare cần quyền gửi thông báo để nhắc nhở giờ xuất phát, cập nhật điểm đón và thông tin hoàn tiền chuyến đi của bạn.',
    [
      {
        text: 'Để sau',
        style: 'cancel',
      },
      {
        text: 'Mở Cài đặt',
        onPress: () => {
          Linking.openSettings().catch((err) => {
            console.warn('Không thể mở cài đặt máy:', err?.message);
          });
        },
      },
    ],
    { cancelable: true },
  );
}

export interface GetDevicePushTokenOptions {
  promptIfDenied?: boolean;
}

/**
 * Khởi tạo kênh thông báo (Notification Channel) và lấy Device Push Token từ Firebase FCM
 */
export async function getDevicePushToken(
  options?: GetDevicePushTokenOptions,
): Promise<string | null> {
  if (isExpoGoAndroid) {
    console.warn(
      'ℹ️ [PushNotifications] Đang chạy trên Expo Go (Android): Tạm thời bỏ qua đăng ký Device Push Token (Cần Development Build npx expo run:android để nhận FCM).',
    );
    return null;
  }

  if (!Notifications) {
    return null;
  }

  if (!Device.isDevice && Platform.OS === 'ios') {
    console.warn('⚠️ Push Notifications trên iOS Simulator không hỗ trợ APNs.');
    return null;
  }

  // 1. Kiểm tra và xin quyền thông báo từ hệ điều hành
  const permissions = await Notifications.getPermissionsAsync();
  let finalStatus = permissions?.status;

  if (finalStatus !== 'granted') {
    const requested = await Notifications.requestPermissionsAsync();
    finalStatus = requested?.status;
  }

  if (finalStatus !== 'granted') {
    console.warn('⚠️ Người dùng từ chối cấp quyền thông báo.');
    if (options?.promptIfDenied) {
      await promptEnableNotifications();
    }
    return null;
  }

  // 2. Thiết lập kênh âm thanh/rung cho Android (Bắt buộc từ Android 8.0+)
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('routeshare_default', {
      name: 'Thông báo RouteShare',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: colors.primary,
      enableVibrate: true,
      enableLights: true,
    });
  }

  // 3. Lấy Device Token từ Firebase FCM
  try {
    const deviceToken = await Notifications.getDevicePushTokenAsync();
    return deviceToken.data;
  } catch (error: any) {
    console.warn('⚠️ Không thể lấy Device Push Token:', error?.message);
    return null;
  }
}
