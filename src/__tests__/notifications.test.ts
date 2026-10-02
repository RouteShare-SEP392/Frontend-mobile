import { Alert } from 'react-native';
import * as Notifications from 'expo-notifications';
import { getDevicePushToken, promptEnableNotifications } from '../lib/notifications';
import { authStorage } from '../lib/storage';

let mockIsDevice = true;

jest.mock('expo-device', () => ({
  get isDevice() {
    return mockIsDevice;
  },
}));

jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  setNotificationChannelAsync: jest.fn(),
  getDevicePushTokenAsync: jest.fn(),
  AndroidImportance: {
    MAX: 5,
  },
}));

describe('Notifications Helper (getDevicePushToken & promptEnableNotifications)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockIsDevice = true;
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should return null when running on simulator / non-device', async () => {
    mockIsDevice = false;

    const token = await getDevicePushToken();
    expect(token).toBeNull();
  });

  it('should return null when user denies permission', async () => {
    (Notifications.getPermissionsAsync as jest.Mock).mockResolvedValue({ status: 'undetermined' });
    (Notifications.requestPermissionsAsync as jest.Mock).mockResolvedValue({ status: 'denied' });

    const token = await getDevicePushToken();
    expect(token).toBeNull();
    expect(Notifications.getDevicePushTokenAsync).not.toHaveBeenCalled();
  });

  it('should configure Android channel and return device token when permission is granted', async () => {
    (Notifications.getPermissionsAsync as jest.Mock).mockResolvedValue({ status: 'granted' });
    (Notifications.getDevicePushTokenAsync as jest.Mock).mockResolvedValue({
      data: 'fcm-device-token-123',
    });

    const token = await getDevicePushToken();
    expect(token).toBe('fcm-device-token-123');
  });

  it('should trigger Alert when permission is denied and promptIfDenied is true', async () => {
    (Notifications.getPermissionsAsync as jest.Mock).mockResolvedValue({ status: 'undetermined' });
    (Notifications.requestPermissionsAsync as jest.Mock).mockResolvedValue({ status: 'denied' });
    jest.spyOn(authStorage, 'getItem').mockResolvedValue(null);
    jest.spyOn(authStorage, 'setItem').mockResolvedValue();

    const alertSpy = jest.spyOn(Alert, 'alert');

    const token = await getDevicePushToken({ promptIfDenied: true });
    expect(token).toBeNull();
    expect(alertSpy).toHaveBeenCalledWith(
      expect.stringContaining('Bật thông báo'),
      expect.stringContaining('RouteShare cần quyền gửi thông báo'),
      expect.arrayContaining([
        expect.objectContaining({ text: 'Để sau' }),
        expect.objectContaining({ text: 'Mở Cài đặt' }),
      ]),
      expect.any(Object),
    );
  });

  it('should respect 24h throttling when promptEnableNotifications is called without force', async () => {
    const recentTime = (Date.now() - 1000).toString(); // 1 second ago
    jest.spyOn(authStorage, 'getItem').mockResolvedValue(recentTime);
    const alertSpy = jest.spyOn(Alert, 'alert');

    await promptEnableNotifications(false);
    expect(alertSpy).not.toHaveBeenCalled();

    // With force=true, it should show regardless of previous timestamp
    await promptEnableNotifications(true);
    expect(alertSpy).toHaveBeenCalled();
  });
});
