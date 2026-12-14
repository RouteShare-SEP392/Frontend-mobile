import React from 'react';
import { Alert } from 'react-native';
import { act, fireEvent, render, renderHook } from '@testing-library/react-native';
import { BookingPaymentCard } from '@/components/booking/booking-payment-card';
import { useBookingReceipt } from '@/hooks/use-booking-receipt';
import type { BookingApi } from '@/types/booking-api';
const mockMutate = jest.fn();
const mockQuery = jest.fn();
const mockRefetch = jest.fn(async () => []);
jest.mock('@apollo/client/react', () => ({
  useApolloClient: () => ({ mutate: mockMutate, query: mockQuery, refetchQueries: mockRefetch }),
}));
const booking = {
  id: 'b',
  fareStatus: 'FINALIZED',
  totalAmount: '120000.00',
  collectionState: 'UNCONFIRMED',
  supportsDropoffSettlement: true,
} as BookingApi;
beforeEach(() => jest.clearAllMocks());
it('retains the persisted repeat passenger breakdown after collection', async () => {
  const ui = await render(
    <BookingPaymentCard
      isOwnerDriver={false}
      booking={{
        ...booking,
        collectionState: 'RECEIVED',
        totalAmount: '85000.00',
        baseAmount: '100000.00',
        discountPercent: '15',
        discountAmount: '15000.00',
      }}
    />,
  );
  expect(ui.getByText('Đã thanh toán')).toBeTruthy();
  expect(ui.getByText(/Phần chia thực tế 100.000/)).toBeTruthy();
  expect(ui.getByText(/Ưu đãi khách quen \(15%\) −15.000/)).toBeTruthy();
});
it('shows the finalized passenger payable without a passenger payment button', async () => {
  const ui = await render(<BookingPaymentCard booking={booking} isOwnerDriver={false} />);
  expect(ui.getByText(/120.000/)).toBeTruthy();
  expect(ui.queryByRole('button', { name: /Xác nhận đã thu/ })).toBeNull();
});
it('keeps the owner-driver receipt action next to an uncollected fare', async () => {
  const confirm = jest.fn().mockResolvedValue(undefined);
  const dialog = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  try {
    const ui = await render(
      <BookingPaymentCard booking={booking} isOwnerDriver onReceived={confirm} />,
    );
    expect(ui.getByText('Chưa thu')).toBeTruthy();
    expect(ui.queryByRole('button', { name: 'Hành khách chưa trả' })).toBeNull();
    await fireEvent.press(ui.getByRole('button', { name: /Xác nhận đã thu/ }));
    expect(dialog.mock.calls[0][1]).toContain('120.000 đ');
    expect(confirm).not.toHaveBeenCalled();
    dialog.mock.calls[0][2]?.find(({ text }) => text === 'Đã nhận tiền mặt')?.onPress?.();
    expect(confirm).toHaveBeenCalledTimes(1);
  } finally {
    dialog.mockRestore();
  }
});
it('treats zero as no payment required instead of a missing amount or cash receipt', async () => {
  const ui = await render(
    <BookingPaymentCard
      booking={{ ...booking, totalAmount: '0.00', collectionState: 'NOT_REQUIRED' }}
      isOwnerDriver
    />,
  );
  expect(ui.getByText('Không cần thanh toán')).toBeTruthy();
  expect(ui.queryByRole('button', { name: /Xác nhận đã thu/ })).toBeNull();
});
it('shows and confirms the exact recorded legacy fare', async () => {
  const ui = await render(
    <BookingPaymentCard
      booking={{ ...booking, totalAmount: '66666.67' }}
      isOwnerDriver
      onReceived={jest.fn().mockResolvedValue(undefined)}
    />,
  );
  expect(ui.getByText('66.667 đ')).toBeTruthy();
  expect(ui.getByRole('button', { name: 'Xác nhận đã thu 66.667 đ' })).toBeTruthy();
});
it('recovers receipt success from authoritative state after a lost mutation response', async () => {
  mockMutate.mockRejectedValue(new Error('Network request failed'));
  mockQuery.mockResolvedValue({ data: { booking: { ...booking, collectionState: 'RECEIVED' } } });
  const r = await renderHook(() => useBookingReceipt('b'));
  await act(async () => {
    await r.result.current.confirm();
  });
  expect(r.result.current.error).toBeNull();
  expect(r.result.current.pending).toBe(false);
});
it('does not pretend receipt succeeded if the authoritative read is still unconfirmed', async () => {
  mockMutate.mockRejectedValue(new Error('Network request failed'));
  mockQuery.mockResolvedValue({ data: { booking } });
  const r = await renderHook(() => useBookingReceipt('b'));
  await act(async () => {
    await expect(r.result.current.confirm()).rejects.toThrow();
  });
  expect(r.result.current.error).toBeTruthy();
  expect(r.result.current.pending).toBe(false);
});
it('preserves confirmed receipt success when a secondary summary refresh fails', async () => {
  mockMutate.mockResolvedValue({});
  mockQuery.mockResolvedValue({ data: { booking: { ...booking, collectionState: 'RECEIVED' } } });
  mockRefetch.mockRejectedValueOnce(new Error('summary offline'));
  const r = await renderHook(() => useBookingReceipt('b'));
  await act(async () => {
    await r.result.current.confirm();
  });
  expect(r.result.current.error).toBeNull();
});

it('distinguishes driver net proceeds including pickup surcharge from customer cash collection', async () => {
  const fare = {
    ...booking,
    totalAmount: '24000',
    driverEarnings: '21980',
    driverNetAfterFeesVnd: '22000',
    pickupSurchargeVnd: 2000,
  };
  const ui = await render(<BookingPaymentCard booking={fare} isOwnerDriver />);
  expect(ui.getByText('Chưa thu')).toBeTruthy();
  expect(ui.getByText('22.000 đ')).toBeTruthy();
  expect(ui.queryByText('21.980 đ')).toBeNull();
  expect(ui.getByText('−2.000 đ')).toBeTruthy();
  expect(ui.getByText(/Gồm phụ phí đón khách 2.000 đ/)).toBeTruthy();
  await ui.rerender(
    <BookingPaymentCard booking={{ ...fare, collectionState: 'RECEIVED' }} isOwnerDriver />,
  );
  expect(ui.getByText('Đã thu')).toBeTruthy();
  expect(ui.queryByText('Chưa thu')).toBeNull();
});
