import React from 'react';
import { act, fireEvent, render } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { BookingTransferAction } from '@/components/booking/booking-transfer-action';

const mockOpen = jest.fn();
const mockRefetch = jest.fn();
let mockReference: string | undefined;
jest.mock('@/hooks/use-direct-transfer', () => ({
  useDirectTransfer: () => ({
    open: mockOpen,
    status: {
      refetch: mockRefetch,
      data: { bookingTransferStatus: { available: true, reference: mockReference } },
    },
  }),
}));

it('opens the passenger QR without confirming a receipt', async () => {
  mockReference = undefined;
  mockOpen.mockResolvedValueOnce({
    data: {
      openBookingTransfer: {
        bankName: 'Vietcombank',
        accountNumber: '00123',
        accountHolder: 'Tài xế test',
        amount: '15750',
        reference: 'RS1234',
        qrPayload: '000201010212',
      },
    },
  });
  const confirm = jest.fn();
  const ui = await render(<BookingTransferAction bookingId="b" driver={false} confirm={confirm} />);
  await act(async () => {
    fireEvent.press(ui.getByRole('button', { name: 'Mở mã VietQR' }));
  });
  expect(await ui.findByLabelText('Mã VietQR chuyển khoản')).toBeTruthy();
  expect(ui.getByText('RS1234')).toBeTruthy();
  expect(ui.getByText('Chờ tài xế xác nhận')).toBeTruthy();
  expect(confirm).not.toHaveBeenCalled();
});

it('asks the driver to verify the reference before recording a transfer', async () => {
  mockReference = 'RS1234';
  mockRefetch.mockResolvedValue({ data: { bookingTransferStatus: { reference: 'RS1234' } } });
  const confirm = jest.fn().mockResolvedValue(undefined);
  const confirmCash = jest.fn().mockResolvedValue(undefined);
  const dialog = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  try {
    const ui = await render(
      <BookingTransferAction
        bookingId="b"
        driver
        amount={15750}
        confirm={confirm}
        confirmCash={confirmCash}
      />,
    );
    await fireEvent.press(ui.getByRole('button', { name: 'Xác nhận đã thu 15.750 đ' }));
    expect(dialog.mock.calls[0][1]).toContain('RS1234');
    expect(confirm).not.toHaveBeenCalled();
    dialog.mock.calls[0][2]?.find(({ text }) => text === 'Để sau')?.onPress?.();
    expect(confirm).not.toHaveBeenCalled();
    expect(confirmCash).not.toHaveBeenCalled();
    await fireEvent.press(ui.getByRole('button', { name: 'Xác nhận đã thu 15.750 đ' }));
    dialog.mock.calls[1][2]?.find(({ text }) => text === 'Đã nhận chuyển khoản')?.onPress?.();
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(confirmCash).not.toHaveBeenCalled();
  } finally {
    dialog.mockRestore();
  }
});
