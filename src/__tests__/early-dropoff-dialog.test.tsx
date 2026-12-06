import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { EarlyDropoffDialog } from '@/components/active-trip/early-dropoff-dialog';
import { useEarlyDropoff } from '@/hooks/use-early-dropoff';

jest.mock('@/hooks/use-early-dropoff', () => ({ useEarlyDropoff: jest.fn() }));
jest.setTimeout(20000);

const mockHook = jest.mocked(useEarlyDropoff);
const props = { bookingId: 'booking', onChanged: jest.fn(async () => {}) };
const quote = {
  id: 'quote',
  bookingId: props.bookingId,
  revision: 'revision',
  tripLegId: 'leg',
  fraction: '0.5',
  totalAmount: '10000',
  remainingObligationAmount: '5000',
  passengerAccepted: false,
};

function showQuote(value: ReturnType<typeof useEarlyDropoff>['quote']) {
  const run = jest.fn(async () => {});
  mockHook.mockReturnValue({
    quote: value,
    reason: '',
    setReason: jest.fn(),
    busy: false,
    error: null,
    loading: false,
    queryError: undefined,
    refresh: jest.fn(
      async () => ({}) as Awaited<ReturnType<ReturnType<typeof useEarlyDropoff>['refresh']>>,
    ),
    run,
    refreshQuote: jest.fn(async () => {}),
    clearError: jest.fn(),
  });
  return run;
}

it('shows request, consent and waiting on the passenger side without a driver confirmation action', async () => {
  const request = showQuote(undefined);
  const screen = await render(<EarlyDropoffDialog {...props} isDriver={false} />);
  await fireEvent.press(screen.getByRole('button', { name: 'Xin xuống sớm' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Gửi yêu cầu' }));
  expect(request).toHaveBeenCalledTimes(1);

  const consent = showQuote(quote);
  await screen.rerender(<EarlyDropoffDialog {...props} isDriver={false} />);
  await fireEvent.press(screen.getByRole('button', { name: 'Đồng ý xuống sớm' }));
  expect(consent).toHaveBeenCalledTimes(1);

  showQuote({ ...quote, passengerAccepted: true });
  await screen.rerender(<EarlyDropoffDialog {...props} isDriver={false} />);
  expect(screen.getByText('Khách đã đồng ý. Chờ tài xế xác nhận trả khách.')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Đồng ý xuống sớm' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Xác nhận đã trả khách sớm' })).toBeNull();
});

it('only enables driver confirmation after passenger consent', async () => {
  const beforeConsent = showQuote(quote);
  const screen = await render(<EarlyDropoffDialog {...props} isDriver />);
  await fireEvent.press(screen.getByRole('button', { name: 'Xem yêu cầu xuống sớm' }));
  const confirm = () => screen.getByRole('button', { name: 'Xác nhận đã trả khách sớm' });
  expect(confirm()).toBeDisabled();
  await fireEvent.press(confirm());
  expect(beforeConsent).not.toHaveBeenCalled();

  const afterConsent = showQuote({
    ...quote,
    passengerAccepted: true,
    walletDriverCreditVnd: '9000',
  });
  await screen.rerender(<EarlyDropoffDialog {...props} isDriver />);
  expect(screen.getByText('Dự kiến vào ví tài xế: 9.000 xu')).toBeTruthy();
  expect(confirm()).toBeEnabled();
  await fireEvent.press(confirm());
  expect(afterConsent).toHaveBeenCalledTimes(1);
});
