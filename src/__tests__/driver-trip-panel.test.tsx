import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { DriverTripPanel } from '@/components/trip-detail/driver-trip-panel';

jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock('@/components/booking/driver-trip-operations', () => ({
  DriverTripOperations: () => null,
}));

it('shows the registered vehicle photo and plate in the trip cost section', async () => {
  const photoUrl = 'https://example.test/cup.jpg';
  const screen = await render(
    <DriverTripPanel
      statusLabel="Đã đăng"
      trip={{
        id: 'trip',
        departureTime: '2026-12-04T01:00:00Z',
        status: 'PUBLISHED',
        isInstantBooking: false,
        totalSeatsOffered: 1,
        totalDistanceKm: 10,
        totalDurationMinutes: 25,
        stops: [],
        vehicle: {
          make: 'Honda',
          model: 'Cup-50',
          plateNumber: '61G43325',
          vehicleType: 'MOTORBIKE',
          photoUrl,
        },
      }}
    />,
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Chi phí & thông tin xe' }));
  const photo = screen.getByLabelText('Ảnh xe Honda Cup-50');
  expect(photo.props.source).toEqual({ uri: photoUrl });
  expect(screen.getByText('Xe máy · 61G43325')).toBeTruthy();
  await fireEvent(photo, 'error');
  expect(screen.queryByLabelText('Ảnh xe Honda Cup-50')).toBeNull();
});
