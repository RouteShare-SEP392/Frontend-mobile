import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { MockedProvider } from '@apollo/client/testing/react';
import NotificationsScreen from '../../app/notifications';
import {
  MY_NOTIFICATIONS_QUERY,
  MARK_NOTIFICATION_READ_MUTATION,
} from '@/graphql/queries/notification.queries';

const mockPush = jest.fn();
const mockDismissTo = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, back: jest.fn(), dismissTo: mockDismissTo }),
  useFocusEffect: jest.fn(),
}));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: jest.requireActual('react-native').View,
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.setTimeout(20000);

it('opens the real detail sheet and its subject even when marking read fails', async () => {
  const notification = {
    __typename: 'InboxNotification',
    id: 'notice',
    bookingId: 'booking',
    notificationType: 'booking.confirmed',
    tripId: null,
    recurringTemplateId: null,
    recurringManagementId: null,
    supportCaseId: null,
    recurringEnrollmentId: null,
    expiresAt: null,
    title: 'Đặt chỗ đã xác nhận',
    body: 'Thông tin đầy đủ đã được lưu trong hộp thư.',
    readAt: null,
    createdAt: '2026-11-05T01:00:00Z',
  };
  const mocks = [
    {
      request: { query: MY_NOTIFICATIONS_QUERY, variables: { first: 20 } },
      result: {
        data: {
          myNotifications: {
            __typename: 'NotificationPage',
            items: [notification],
            hasNextPage: false,
            endCursor: 'cursor',
          },
        },
      },
    },
    {
      request: { query: MARK_NOTIFICATION_READ_MUTATION, variables: { id: 'notice' } },
      error: new Error('network unavailable'),
    },
  ];
  const ui = await render(
    <MockedProvider mocks={mocks}>
      <NotificationsScreen />
    </MockedProvider>,
  );
  await fireEvent.press(await ui.findByRole('button', { name: 'Chưa đọc. Đặt chỗ đã xác nhận' }));
  expect(ui.getByText('Chi tiết thông báo')).toBeTruthy();
  expect(ui.getAllByText(notification.body).length).toBeGreaterThan(1);
  await waitFor(() => expect(ui.getByText(/Chưa đánh dấu đã đọc được/)).toBeTruthy());
  await fireEvent.press(ui.getByText('Xem đặt chỗ'));
  expect(mockPush).toHaveBeenCalledWith({ pathname: '/booking/[id]', params: { id: 'booking' } });
});

it('opens the authorized support case from its result notification', async () => {
  const notification = {
    __typename: 'InboxNotification',
    id: 'support-notice',
    bookingId: null,
    notificationType: 'POST_TRIP_SUPPORT_RESOLVED',
    tripId: null,
    recurringTemplateId: null,
    recurringManagementId: null,
    recurringEnrollmentId: null,
    supportCaseId: 'support-case',
    expiresAt: null,
    title: 'Yêu cầu hỗ trợ đã có kết quả',
    body: 'Mở yêu cầu hỗ trợ để xem phản hồi.',
    readAt: '2026-11-05T01:00:00Z',
    createdAt: '2026-11-05T01:00:00Z',
  };
  const ui = await render(
    <MockedProvider
      mocks={[
        {
          request: { query: MY_NOTIFICATIONS_QUERY, variables: { first: 20 } },
          result: {
            data: {
              myNotifications: { items: [notification], hasNextPage: false, endCursor: 'cursor' },
            },
          },
        },
      ]}
    >
      <NotificationsScreen />
    </MockedProvider>,
  );
  await fireEvent.press(await ui.findByText(notification.title));
  await fireEvent.press(ui.getByText('Xem yêu cầu'));
  expect(mockPush).toHaveBeenCalledWith({
    pathname: '/support-cases',
    params: { id: 'support-case' },
  });
});

it('returns to Home from the header logo', async () => {
  const ui = await render(
    <MockedProvider
      mocks={[
        {
          request: { query: MY_NOTIFICATIONS_QUERY, variables: { first: 20 } },
          result: {
            data: { myNotifications: { items: [], hasNextPage: false, endCursor: null } },
          },
        },
      ]}
    >
      <NotificationsScreen />
    </MockedProvider>,
  );
  await fireEvent.press(ui.getByLabelText('Về trang chủ'));
  expect(mockDismissTo).toHaveBeenCalledWith('/(tabs)');
});
