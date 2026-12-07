import { useQuery } from '@apollo/client/react';
import { fireEvent, render } from '@testing-library/react-native';
import { WalletHistory } from '@/components/payment/wallet-history';

jest.mock('expo-router', () => ({
  useFocusEffect: jest.fn(),
  useRouter: jest.fn(() => ({ push: jest.fn() })),
}));
jest.mock('@apollo/client/react', () => ({ useQuery: jest.fn() }));

function settlement(amountVnd: string, availableDeltaVnd: string | null) {
  jest.mocked(useQuery).mockReturnValue({
    data: {
      myWalletHistory: [
        {
          id: 'entry',
          kind: 'BOOKING_PAYMENT',
          amountVnd,
          availableDeltaVnd,
          status: 'SUCCEEDED',
          createdAt: '2026-12-07T14:45:00Z',
          transactionCode: 'VC-entry',
          feesVnd: null,
        },
      ],
    },
  } as ReturnType<typeof useQuery>);
  return render(<WalletHistory />);
}

it('shows the recorded wallet credit before opening the settlement', async () => {
  const ui = await settlement('9500', '19000');
  expect(ui.getByLabelText('Cộng 19.000 xu')).toBeTruthy();
  expect(ui.getByText('Cước đã chốt 9.500 xu')).toBeTruthy();
  expect(ui.queryByText('Dùng từ khoản tạm giữ')).toBeNull();
  await fireEvent.press(ui.getByText('Trả lại tiền tạm giữ'));
  expect(ui.getByText('Dùng từ khoản tạm giữ')).toBeTruthy();
  expect(ui.getByText('Trả lại ví')).toBeTruthy();
});

it.each([
  ['0', 'Số dư khả dụng không đổi'],
  [null, 'Chưa có dữ liệu biến động số dư'],
])('distinguishes zero and unknown balance movement (%s)', async (delta, label) => {
  const ui = await settlement('38200', delta);
  expect(ui.getByText('Thanh toán từ khoản tạm giữ')).toBeTruthy();
  expect(ui.getByText(label)).toBeTruthy();
  expect(ui.queryByLabelText(/Trừ|Cộng/)).toBeNull();
});
