import { fireEvent, render, screen } from '@testing-library/react-native';
import { BookingWalletPayment } from '@/components/payment/booking-wallet-payment';

const quote = { maximumVnd: '90000', availableVnd: '70000', reference: 'quote' };

it('shows cash as the default even when the wallet is unavailable', async () => {
  await render(
    <BookingWalletPayment
      selected={false}
      changed={false}
      shortfall={0n}
      disabled={false}
      onSelect={jest.fn()}
      onOpenWallet={jest.fn()}
    />,
  );
  expect(screen.getByRole('radio', { name: 'Tiền mặt', checked: true })).toBeTruthy();
  expect(screen.queryByRole('radio', { name: 'Ví RouteShare' })).toBeNull();
});

it('keeps cash selected until the passenger explicitly chooses the wallet', async () => {
  const onSelect = jest.fn();
  await render(
    <BookingWalletPayment
      quote={quote}
      selected={false}
      changed={false}
      shortfall={0n}
      disabled={false}
      onSelect={onSelect}
      onOpenWallet={jest.fn()}
    />,
  );
  expect(screen.getByRole('radio', { name: 'Tiền mặt', checked: true })).toBeTruthy();
  expect(screen.queryByLabelText('Tạm giữ khi đặt chỗ 90.000 xu')).toBeNull();
  await fireEvent.press(screen.getByText('Ví RouteShare'));
  expect(onSelect).toHaveBeenCalledWith(true);
});

it('shows the quoted hold and opens the wallet for the shortfall', async () => {
  const onOpenWallet = jest.fn();
  await render(
    <BookingWalletPayment
      quote={quote}
      selected
      changed={false}
      shortfall={20000n}
      disabled={false}
      onSelect={jest.fn()}
      onOpenWallet={onOpenWallet}
    />,
  );
  expect(screen.getByRole('radio', { name: 'Ví RouteShare', checked: true })).toBeTruthy();
  expect(screen.getByLabelText('Tạm giữ khi đặt chỗ 90.000 xu')).toBeTruthy();
  expect(screen.queryByText(/Chốt tiền khi bạn xuống xe/)).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Giải thích khoản tạm giữ' }));
  expect(screen.getByText(/Chốt tiền khi bạn xuống xe/)).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Mở ví · Cần thêm 20.000 xu' }));
  expect(onOpenWallet).toHaveBeenCalledTimes(1);
});
