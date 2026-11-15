import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { RepeatPassengerAction } from '@/components/booking/repeat-passenger-action';

jest.mock('@apollo/client/react', () => ({
  useQuery: () => ({ data: undefined, error: undefined, refetch: jest.fn() }),
  useMutation: () => [jest.fn()],
}));

const preference = (discountPercent: number, active = true) => ({
  maxPercent: 20,
  preference: { passengerId: 'p1', discountPercent, active },
});

it('labels the discount as "Giảm X%" and opens the discount sheet when tapped', async () => {
  const view = await render(
    <RepeatPassengerAction
      bookingId="b1"
      initialPreference={preference(10)}
      trigger="pill"
      passengerName="Lan"
    />,
  );
  expect(view.getByText('Giảm 10%')).toBeTruthy();
  expect(view.queryByText('Sửa')).toBeNull();
  expect(view.queryByText('−10%')).toBeNull();

  await fireEvent.press(view.getByLabelText('Sửa mức giảm cho Lan, đang giảm 10%'));
  expect(view.getByText('Sửa mức giảm')).toBeTruthy();
  expect(view.getByText('15%')).toBeTruthy();
});

it('shows the capped (effective) rate when the saved rate exceeds the current maximum', async () => {
  const view = await render(
    <RepeatPassengerAction
      bookingId="b1"
      initialPreference={{ ...preference(30), maxPercent: 20 }}
      trigger="pill"
    />,
  );
  expect(view.getByText('Giảm 20%')).toBeTruthy();
});

it('shows "Đã tắt" for a disabled preference', async () => {
  const view = await render(
    <RepeatPassengerAction
      bookingId="b1"
      initialPreference={preference(10, false)}
      trigger="pill"
    />,
  );
  expect(view.getByText('Đã tắt')).toBeTruthy();
});
