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
  await fireEvent(screen.getByLabelText('Ảnh xe Xe đã đăng ký'), 'error');
  expect(screen.getByText('PP')).toBeTruthy();
  expect(screen.getByText('Chưa tải được ảnh xe')).toBeTruthy();
  await screen.rerender(
    <BookingDriverCard name="Phạm Phúc" avatarUrl="https://example.test/fresh.jpg" />,
  );
  expect(screen.getByLabelText('Ảnh đại diện tài xế Phạm Phúc')).toBeTruthy();
});
