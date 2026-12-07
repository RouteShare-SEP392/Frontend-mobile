import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import {
  BookingFareSummary,
  DriverFareSummary,
} from '@/components/fare-breakdown/fare-breakdown-content';
import { BookingFareDetails } from '@/components/booking/booking-fare-details';
import { bookingFare, moneyLabel, collectionLabel } from '@/lib/fare-breakdown';
import type { BookingApi } from '@/types/booking-api';
import type { DriverTripSummary } from '@/types/driver-trip-summary';
jest.setTimeout(20000);
const booking = (over: Partial<BookingApi> = {}) =>
  ({
    id: 'b1',
    status: 'COMPLETED',
    fareStatus: 'FINALIZED',
    totalAmount: '15302.49',
    estimatedTotalAmount: '20000',
    collectionState: 'UNCONFIRMED',
    seatsBooked: 2,
    ...over,
  }) as BookingApi;
it('preserves the selected booking finalized amount', () => {
  expect(bookingFare(booking()).amount).toBe('15302.49');
  expect(bookingFare(booking({ id: 'b2', totalAmount: '7652' })).amount).toBe('7652');
  expect(moneyLabel('15302.49')).toBe('15.302,49 đ');
  expect(bookingFare(booking({ fareStatus: 'ESTIMATED' })).amount).toBe('20000');
});
it('never replaces missing finalized money with estimates or zero', () => {
  expect(bookingFare(booking({ totalAmount: null })).amount).toBeNull();
  for (const value of [null, undefined, '', 'NaN', '-1', 'Infinity'])
    expect(moneyLabel(value)).toBe('Chưa có dữ liệu');
  expect(moneyLabel('0')).toBe('0 đ');
});
it('keeps collection separate from completion, including zero and legacy unknown states', () => {
  expect(collectionLabel(booking(), false)).toBe('Chưa xác nhận thu');
  expect(collectionLabel(booking({ collectionState: 'RECEIVED' }), false)).toBe('Đã thanh toán');
  expect(collectionLabel(booking({ totalAmount: '0' }), false)).toBe('Không cần thanh toán');
  expect(collectionLabel(booking({ collectionState: null }), false)).toBe('Chưa có xác nhận thu');
  expect(bookingFare(booking({ status: 'CANCELLED' })).amount).toBe('15302.49');
  expect(bookingFare(booking({ status: 'CANCELLED', fareStatus: 'ESTIMATED' })).amount).toBeNull();
});
it('shows the recorded amount returned from a completed wallet booking', async () => {
  const ui = await render(
    <BookingFareDetails
      booking={booking({
        receiptMethod: 'WALLET',
        collectionState: 'RECEIVED',
        totalAmount: '9500',
        estimatedTotalAmount: '28500',
        walletOriginalHoldVnd: '28500',
        walletReleasedVnd: '19000',
      })}
    />,
  );
  expect(ui.queryByText('Đã trả lại ví')).toBeNull();
  await fireEvent.press(ui.getByRole('button', { name: 'Xem chi tiết thanh toán, 9.500 đ' }));
  expect(ui.getByText('Dùng từ khoản tạm giữ')).toBeTruthy();
  expect(ui.getByText('19.000 đ')).toBeTruthy();
  expect(ui.getByText('0 đ')).toBeTruthy();
});

it('renders a different real amount for each booking and no mock discounts', async () => {
  const ui = await render(<BookingFareSummary booking={booking()} />);
  expect(ui.getByText('15.302,49 đ')).toBeTruthy();
  await ui.rerender(<BookingFareSummary booking={booking({ id: 'b2', totalAmount: '7652' })} />);
  expect(ui.getByText('7.652 đ')).toBeTruthy();
  expect(ui.queryByText('15.302,49 đ')).toBeNull();
  expect(ui.queryByText(/αS|βS|Trả tối đa/)).toBeNull();
});
it('renders server driver totals separately from received money and preserves missing data', async () => {
  const summary = {
    finalizedTotalAmount: '20000',
    collectedAmount: '5000',
    netCollectedAmount: '4522.25',
    collectedPlatformFee: '500',
    driverWalletCredit: '1900',
    walletPlatformCredit: '100',
    cashCollectedAmount: '3000',
    cashPlatformFee: '400',
    walletFeeDebited: '300',
    walletFeeOutstanding: '200',
    uncollectedAmount: '15000',
    platformFee: '2000',
    driverEarnings: null,
  } as unknown as DriverTripSummary;
  const ui = await render(<DriverFareSummary summary={summary} />);
  await fireEvent.press(ui.getByLabelText('Chi tiết chi phí'));
  expect(ui.getByText('20.000 đ')).toBeTruthy();
  expect(ui.getAllByText('15.000 đ').length).toBeGreaterThan(0);
  expect(ui.getAllByText('Chưa có dữ liệu').length).toBeGreaterThan(0);

  await ui.rerender(
    <DriverFareSummary
      summary={summary}
      historyLayout
      bookings={[
        booking({
          collectionState: 'RECEIVED',
          discountAmount: '1000',
          discountPercent: '10',
          discountSource: 'WISHLIST',
          originalFareAmount: '16302.49',
        }),
      ]}
    />,
  );
  expect(ui.getByText('Tiền thực nhận')).toBeTruthy();
  expect(ui.getByText('4.522,25 đ')).toBeTruthy();
  expect(ui.queryByText('15.000 đ')).toBeNull();
  await fireEvent.press(ui.getByRole('button', { name: 'Tiền thực nhận, 4.522,25 đ' }));
  expect(ui.queryByText('Khách đã thanh toán')).toBeNull();
  expect(ui.getByText('Đã cộng vào ví tài xế')).toBeTruthy();
  expect(ui.getByText('+1.900 đ')).toBeTruthy();
  expect(ui.getByText('Đã thu tiền mặt')).toBeTruthy();
  expect(ui.getByText('+3.000 đ')).toBeTruthy();
  expect(ui.queryByText('Tổng phí nền tảng')).toBeNull();
  expect(ui.getByText('−100 đ')).toBeTruthy();
  expect(ui.getByText('−400 đ')).toBeTruthy();
  expect(ui.getByText('Đã trừ phí từ ví tài xế')).toBeTruthy();
  expect(ui.getByText('−300 đ')).toBeTruthy();
  expect(ui.getByText('Phí nền tảng còn thiếu')).toBeTruthy();
  expect(ui.getByText('200 đ')).toBeTruthy();
  expect(ui.queryByLabelText('Tiền mặt')).toBeNull();
  expect(ui.getByText('−10%')).toBeTruthy();
  expect(ui.queryByText('Giá trước giảm')).toBeNull();
  await fireEvent.press(ui.getByRole('button', { name: 'Chi tiết giá Hành khách' }));
  expect(ui.getByText('Giá trước giảm')).toBeTruthy();
  expect(ui.getByText('16.302,49 đ')).toBeTruthy();
  expect(ui.getByText('−1.000 đ')).toBeTruthy();
  expect(ui.getByText('Khách đã trả')).toBeTruthy();
});

it('shows a fully debited cash fee once and preserves unclassified receipt totals', async () => {
  const summary = {
    collectedAmount: '28600',
    netCollectedAmount: '22800',
    collectedPlatformFee: '5800',
    cashCollectedAmount: '28600',
    cashPlatformFee: '5800',
    walletFeeDebited: '5800',
    walletFeeOutstanding: '0',
  } as DriverTripSummary;
  const ui = await render(<DriverFareSummary summary={summary} historyLayout />);
  await fireEvent.press(ui.getByRole('button', { name: 'Tiền thực nhận, 22.800 đ' }));
  expect(ui.getByText('+28.600 đ')).toBeTruthy();
  expect(ui.getByText('−5.800 đ')).toBeTruthy();
  expect(ui.getByText('Đã trừ từ ví tài xế')).toBeTruthy();
  expect(ui.queryByText('Khách đã thanh toán')).toBeNull();
  await ui.rerender(
    <DriverFareSummary
      summary={{ ...summary, collectedAmount: '30000', collectedPlatformFee: '6000' }}
      historyLayout
    />,
  );
  expect(ui.getByText('30.000 đ')).toBeTruthy();
  expect(ui.getByText('−6.000 đ')).toBeTruthy();
});
