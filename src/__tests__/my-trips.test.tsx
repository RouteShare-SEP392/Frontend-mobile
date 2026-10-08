import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { MockedProvider } from '@apollo/client/testing/react';
import MyTripsScreen from '@app/(tabs)/my-trips';
import { MY_PUBLISHED_TRIPS_QUERY } from '@/graphql/queries/trip.queries';

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn() }),
}));

jest.mock('@/context/auth.context', () => ({
  useAuth: () => ({ user: null, isAuthenticated: false }),
}));

const mocks = [
  {
    request: {
      query: MY_PUBLISHED_TRIPS_QUERY,
    },
    result: {
      data: {
        myPublishedTrips: [],
      },
    },
  },
];

test('switches from upcoming to history', async () => {
  const rendered = await render(
    <MockedProvider mocks={mocks}>
      <MyTripsScreen />
    </MockedProvider>,
  );
  expect(rendered.getByText('Quốc Huy')).toBeTruthy();

  fireEvent.press(rendered.getByText('Lịch sử'));

  await waitFor(() => {
    expect(rendered.getByText('Tài xế đã đủ chỗ')).toBeTruthy();
  });
}, 15000);
