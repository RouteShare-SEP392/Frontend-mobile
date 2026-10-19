import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { MockedProvider } from '@apollo/client/testing/react';
import MyTripsScreen from '@app/(tabs)/my-trips';
import TripHistoryScreen from '@app/trip-history';
import { MY_PUBLISHED_TRIPS_QUERY } from '@/graphql/queries/trip.queries';

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), back: jest.fn() }),
  useFocusEffect: (effect: () => (() => void) | undefined) =>
    jest.requireActual('react').useEffect(effect, [effect]),
}));
jest.mock('@/hooks/use-is-driver-approved', () => ({ useIsDriverApproved: () => false }));
const mocks = [
  {
    request: { query: MY_PUBLISHED_TRIPS_QUERY },
    result: { data: { myPublishedTrips: [] } },
    maxUsageCount: 10,
  },
];

test('shows today and upcoming days instead of a history tab', async () => {
  const view = await render(
    <MockedProvider mocks={mocks}>
      <MyTripsScreen />
    </MockedProvider>,
  );
  expect(view.getByRole('tab', { name: 'Hôm nay' })).toBeTruthy();
  expect(view.queryByText('Lịch sử')).toBeNull();
  await fireEvent.press(view.getByRole('tab', { name: 'Sắp tới' }));
  await waitFor(() => expect(view.getByText('Quốc Huy')).toBeTruthy());
  expect(view.getByLabelText('Lọc ngày Ngày mai')).toBeTruthy();
  await fireEvent.press(view.getByLabelText('Lọc ngày Ngày mai'));
  expect(view.getByText('Quốc Huy')).toBeTruthy();
}, 15000);

test('keeps ended bookings accessible on the separate history screen', async () => {
  const view = await render(
    <MockedProvider mocks={mocks}>
      <TripHistoryScreen />
    </MockedProvider>,
  );
  await waitFor(() => expect(view.getByText('Bạn đã hủy chuyến')).toBeTruthy());
  expect(view.getByText('Lịch sử chuyến đi')).toBeTruthy();
}, 15000);
