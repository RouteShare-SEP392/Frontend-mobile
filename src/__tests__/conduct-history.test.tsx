import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import ConductHistoryScreen from '../../app/conduct-history';
import { useConductHistory } from '@/hooks/use-conduct-history';

jest.mock('expo-router', () => ({ useRouter: () => ({}), useLocalSearchParams: () => ({}) }));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: jest.requireActual<typeof import('react-native')>('react-native').View,
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('@/hooks/use-conduct-history', () => ({ useConductHistory: jest.fn() }));

it('shows the API decision for the selected role and reveals the user-facing reason on demand', async () => {
  (useConductHistory as jest.Mock).mockImplementation((role) => ({
    data: {
      myConductHistory: {
        balance: role === 'PASSENGER' ? 0 : 12,
        hasMore: false,
        items:
          role === 'PASSENGER'
            ? [
                {
                  id: 'decision',
                  title: 'Không có mặt tại điểm đón',
                  code: 'P01',
                  topicLabel: 'Đón khách và đúng giờ',
                  delta: -2,
                  reason: 'Đã đối chiếu giờ hẹn',
                  createdAt: '2026-01-16T03:00:00.000Z',
                  occurredAt: '2026-01-15T02:30:00.000Z',
                  tripId: 'trip-test',
                  bookingId: 'booking-test',
                  reversedBy: null,
                },
              ]
            : [],
      },
    },
  }));
  await render(<ConductHistoryScreen />);
  expect(screen.getByText(/Bạn chưa thể đặt chuyến mới/)).toBeTruthy();
  expect(screen.getByText('Đón khách và đúng giờ · P01')).toBeTruthy();
  expect(screen.queryByText('Đã đối chiếu giờ hẹn')).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: /^Không có mặt tại điểm đón/ }));
  expect(screen.getByText('Đã đối chiếu giờ hẹn')).toBeTruthy();
  expect(screen.getByText(/Thời điểm xảy ra:.*09:30/)).toBeTruthy();
  expect(screen.getByText('Mã đặt chỗ: booking-test')).toBeTruthy();
  await fireEvent.press(screen.getByRole('tab', { name: 'Tài xế' }));
  expect(screen.queryByText('Đã đối chiếu giờ hẹn')).toBeNull();
  expect(screen.getByText('12/12 điểm')).toBeTruthy();
  expect(screen.queryByText('Đón khách và đúng giờ · P01')).toBeNull();
});
