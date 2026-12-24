import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { BookingHistorySummary } from '@/components/booking/booking-history-summary';
import { BookingFareDetails } from '@/components/booking/booking-fare-details';
import { ConfirmedPassengerItem } from '@/components/booking/driver-booking-items';
import type { BookingApi } from '@/types/booking-api';
jest.mock('@/features/booking-chat/booking-chat-link', () => ({
  BookingChatHistoryLink: () => null,
}));
jest.mock('@/features/booking-chat/booking-incident-action', () => ({
  BookingIncidentAction: () => null,
}));

jest.mock('@/components/booking/repeat-passenger-action', () => ({
  RepeatPassengerAction: () => null,
}));
const mockPayment = jest.fn((_props: unknown) => null);
jest.mock('@/components/booking/booking-payment-panel', () => ({
  BookingPaymentPanel: (props: unknown) => mockPayment(props),
}));
const mockMap = jest.fn((_props: unknown) => null);
jest.setTimeout(20000);
jest.mock('@/components/booking/history-route-map', () => ({
  HistoryRouteMap: (props: unknown) => mockMap(props),
}));
const booking = {
  id: 'b',
  bookingCode: 'RS123',
  tripId: 't',
  status: 'COMPLETED',
  seatsBooked: 2,
  fareStatus: 'FINALIZED',
  estimatedTotalAmount: '15000',
  totalAmount: '12345.67',
  collectionState: 'UNCONFIRMED',
  plannedPickupTime: '2026-11-04T01:00:00Z',
  plannedDropoffTime: '2026-11-04T02:00:00Z',
  boardedAt: '2026-11-04T01:10:00Z',
  alightedAt: '2026-11-04T02:05:00Z',
  pickupLabel: 'Điểm A',
  dropoffLabel: 'Điểm B',
} as BookingApi;

it('shows the saved estimate expanded by default without changing the total or inferring missing fees', async () => {
  const pendingFare: BookingApi = { ...booking, status: 'CONFIRMED', fareStatus: 'UNFINALIZED' };
  const ui = await render(<BookingFareDetails booking={pendingFare} />);
  expect(ui.getByRole('button', { name: /Tổng tiền dự kiến/, expanded: true })).toBeTruthy();
  expect(ui.getByText('Đặt chỗ này chưa có bảng chi tiết giá.')).toBeTruthy();
  expect(ui.queryByText('Phí nền tảng')).toBeNull();

  await ui.rerender(
    <BookingFareDetails
      booking={{
        ...pendingFare,
        estimatedFareDetails: {
          baseAmount: '12048.40',
          platformFee: '3012.10',
          discountAmount: '60.50',
        },
      }}
    />,
  );
  expect(ui.getByText('15.000 đ')).toBeTruthy();
  expect(ui.getByText('Phần chia chi phí')).toBeTruthy();
  expect(ui.getByText('12.048 đ')).toBeTruthy();
  expect(ui.getByText('Phí nền tảng')).toBeTruthy();
  expect(ui.getByText('3.012 đ')).toBeTruthy();
  expect(ui.queryByText('Chi tiết thanh toán')).toBeNull();
  await fireEvent.press(ui.getByRole('button', { name: /Tổng tiền dự kiến/, expanded: true }));
  expect(ui.queryByText('Phí nền tảng')).toBeNull();
});
it('shows real money, saved map and actual journey while keeping the appointment distinct', async () => {
  mockMap.mockClear();
  const ui = await render(<BookingHistorySummary booking={booking} />);
  expect(ui.getByText('12.346 đ')).toBeTruthy();
  expect(ui.getByText('Chưa xác nhận thu')).toBeTruthy();
  await fireEvent.press(ui.getByLabelText(/Xem chi tiết thanh toán/));
  expect(ui.getByText('15.000 đ')).toBeTruthy();
  expect(ui.getByText('Tổng tiền đã chốt')).toBeTruthy();
  expect(ui.getAllByText('12.346 đ')).toHaveLength(3);
  expect(ui.getByText('Còn phải trả')).toBeTruthy();
  expect(ui.getByText('Chưa ghi nhận phương thức')).toBeTruthy();
  expect(ui.queryByText(/Giảm giá/)).toBeNull();
  await fireEvent.press(
    ui.getByRole('button', { name: /Xem chi tiết thanh toán/, expanded: true }),
  );
  expect(ui.queryByText('Còn phải trả')).toBeNull();
  expect(mockMap).toHaveBeenCalled();
  expect(ui.getAllByText('RS123')).toHaveLength(1);
  expect(ui.getByText('08:00')).toBeTruthy();
  expect(ui.getByText(/Hẹn đón/)).toBeTruthy();
  expect(ui.getByText('09:00')).toBeTruthy();
  expect(ui.getByText(/Đã đón:.*08:10/)).toBeTruthy();
  expect(ui.getByText(/Đã xuống xe:.*09:05/)).toBeTruthy();
  expect(ui.getByText(/Muộn hơn giờ dự kiến/)).toBeTruthy();
  expect(ui.queryByLabelText('Bản đồ hành trình')).toBeNull();
});

it('shows the saved discount separately from the finalized amount', async () => {
  const ui = await render(
    <BookingHistorySummary
      booking={{
        ...booking,
        originalFareAmount: '14000',
        discountPercent: '10',
        discountAmount: '1400',
        totalAmount: '12600',
      }}
    />,
  );
  await fireEvent.press(ui.getByLabelText(/Xem chi tiết thanh toán/));
  expect(ui.getByText('Giá trước giảm')).toBeTruthy();
  expect(ui.getByText('14.000 đ')).toBeTruthy();
  expect(ui.getByText('Giảm giá khách quen (10%)')).toBeTruthy();
  expect(ui.getByText('−1.400 đ')).toBeTruthy();
});
it('keeps canceled debts and reported absence separate from successful rides', async () => {
  const ui = await render(
    <BookingHistorySummary
      booking={{
        ...booking,
        status: 'CANCELLED',
        cancellationReasonCode: 'PASSENGER_ABSENCE_REPORTED',
        boardedAt: null,
        alightedAt: null,
      }}
    />,
  );
  expect(ui.getByText(/chưa phải kết luận lỗi/)).toBeTruthy();
  expect(ui.getByText('12.346 đ')).toBeTruthy();
  expect(ui.queryByText('Hoàn thành')).toBeNull();
  expect(ui.queryByText(/(?:Sớm hơn|Đúng|Muộn hơn) giờ dự kiến/)).toBeNull();
});
it('keeps driver passenger details compact and receipt controls accessible after completion', async () => {
  mockPayment.mockClear();
  const ui = await render(
    <ConfirmedPassengerItem
      booking={{ ...booking, passengerDisplayName: 'Khách B', alightedAt: '2026-11-04T02:00:45Z' }}
      historical
    />,
  );
  expect(ui.queryByText('12.346 đ')).toBeNull();
  expect(mockPayment).not.toHaveBeenCalled();
  await fireEvent.press(ui.getByLabelText('Chi tiết khách Khách B'));
  expect(ui.getByText(/đã đón 08:10/)).toBeTruthy();
  expect(ui.getByText('Đúng giờ dự kiến')).toBeTruthy();
  expect(mockPayment).toHaveBeenCalledWith(
    expect.objectContaining({ booking: expect.objectContaining({ id: 'b' }), isOwnerDriver: true }),
  );
});

it('collapses only intermediate stops in the booked interval', async () => {
  const stops = [0, 1, 2, 3, 4, 5, 6].map((i) => {
    const stamp = new Date(Date.parse(booking.plannedPickupTime) + i * 600000).toISOString();
    return {
      id: String(i),
      sequenceOrder: i,
      stopType: 'INTERMEDIATE_STOP',
      stopName: 'Trạm ' + i,
      stopAddress: '',
      plannedArrivalTime: stamp,
      plannedDepartureTime: stamp,
    };
  });
  const ui = await render(<BookingHistorySummary booking={booking} trip={{ stops } as never} />);
  expect(ui.queryAllByText(/^Trạm /)).toHaveLength(2);
  await fireEvent.press(ui.getByText('Xem thêm 3 điểm dừng'));
  expect(ui.queryAllByText(/^Trạm /)).toHaveLength(5);
  expect(ui.queryByText('Trạm 0')).toBeNull();
  expect(ui.queryByText('Trạm 6')).toBeNull();
});
