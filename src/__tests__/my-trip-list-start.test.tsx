import React from 'react';
import { render } from '@testing-library/react-native';
import { MyTripList } from '@/components/trips/my-trip-list';
import type { useMyTrips } from '@/hooks/use-my-trips';

jest.mock('expo-router', () => ({
  useIsFocused: () => true,
  useRouter: () => ({ push: jest.fn() }),
}));
jest.mock('@apollo/client/react', () => ({ useMutation: () => [jest.fn(), { loading: false }] }));

it('shows start and resume directly in the driver trip list', async () => {
  const departureTime = new Date().toISOString();
  const trips = {
    pendingCountByTrip: {},
    loadMoreBookings: jest.fn().mockResolvedValue(undefined),
    sections: [
      {
        title: 'Hôm nay',
        data: ['PUBLISHED', 'IN_PROGRESS'].map((status) => ({
          id: status,
          kind: 'published',
          departureAt: departureTime,
          trip: { id: status, status, departureTime, totalSeatsOffered: 1 },
        })),
      },
    ],
  } as unknown as ReturnType<typeof useMyTrips>;

  const screen = await render(<MyTripList trips={trips} emptyMessage="Chưa có chuyến" />);
  expect(screen.getByRole('button', { name: 'Bắt đầu chuyến' })).toBeEnabled();
  expect(screen.getByRole('button', { name: 'Mở chuyến đang diễn ra' })).toBeEnabled();
});
