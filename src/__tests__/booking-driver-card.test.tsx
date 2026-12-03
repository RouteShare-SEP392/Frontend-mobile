import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { BookingDriverCard } from '@/components/booking/booking-driver-card';
it('falls back on failed photos and accepts a refreshed signed URL', async () => {
  const screen = await render(
    <BookingDriverCard
      name="Phạm Phúc"
      avatarUrl="https://example.test/expired.jpg"
      vehiclePhotoUrl="https://example.test/expired-car.jpg"
    />,
  );
  await fireEvent(screen.getByLabelText('Ảnh đại diện tài xế Phạm Phúc'), 'error');
  await fireEvent(screen.getByLabelText('Ảnh xe Chưa có thông tin xe'), 'error');
  expect(screen.getByText('PP')).toBeTruthy();
  // A failed vehicle photo falls back to the vehicle-type icon instead of an empty box.
  expect(screen.queryByLabelText('Ảnh xe Chưa có thông tin xe')).toBeNull();
  await screen.rerender(
    <BookingDriverCard
      name="Phạm Phúc"
      avatarUrl="https://example.test/fresh.jpg"
      vehiclePhotoUrl="https://example.test/fresh-car.jpg"
      vehicleType="CAR_7_SEATS"
    />,
  );
  expect(screen.getByLabelText('Ảnh đại diện tài xế Phạm Phúc')).toBeTruthy();
  expect(screen.getByLabelText('Ảnh xe Xe 7 chỗ')).toBeTruthy();
});

it('shows the registered vehicle model, type and plate together', async () => {
  const screen = await render(
    <BookingDriverCard
      name="Phạm Phúc"
      vehicleLabel="Toyota Innova"
      vehicleType="CAR_7_SEATS"
      vehiclePlate="51A-12345"
    />,
  );
  expect(screen.getByText('Phạm Phúc')).toBeTruthy();
  expect(screen.getByText('Toyota Innova')).toBeTruthy();
  expect(screen.getByText('Xe 7 chỗ · 51A-12345')).toBeTruthy();
});
