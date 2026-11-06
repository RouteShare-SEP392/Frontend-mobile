import React from 'react';
import { render } from '@testing-library/react-native';
import { PublishDepartureFields } from '@/components/publish/publish-departure-fields';
jest.mock('@/components/home/date-picker-modal', () => ({ DatePickerModal: () => null }));
jest.mock('@/components/home/time-picker-modal', () => ({ TimePickerModal: () => null }));
it('offers a date for a single trip but only the shared time for recurring publication', async () => {
  const props = { date: new Date(), time: '17:30', onDate: jest.fn(), onTime: jest.fn() };
  const screen = await render(<PublishDepartureFields {...props} />);
  expect(screen.getByLabelText('Chọn ngày khởi hành')).toBeTruthy();
  await screen.rerender(<PublishDepartureFields {...props} recurring />);
  expect(screen.queryByLabelText('Chọn ngày khởi hành')).toBeNull();
  expect(screen.getByLabelText('Chọn giờ khởi hành')).toBeTruthy();
});
