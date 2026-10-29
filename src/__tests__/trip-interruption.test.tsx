import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { TripInterruptionDialog } from '@/components/active-trip/trip-interruption-dialog';
const mockMutate = jest.fn(),
  mockQuery = jest.fn(),
  mockRouter = { replace: jest.fn() };
jest.mock('@apollo/client/react', () => ({
  useApolloClient: () => ({ mutate: mockMutate, query: mockQuery }),
}));
jest.mock('expo-router', () => ({ useRouter: () => mockRouter }));
beforeEach(() => jest.clearAllMocks());
it('does not claim breakdown succeeded when a lost response resolves to cancellation for another reason', async () => {
  mockMutate.mockRejectedValue(new Error('network'));
  mockQuery.mockResolvedValue({
    data: { tripDetail: { status: 'CANCELLED', cancellationReason: 'ADMIN_CANCELLED' } },
  });
  const ui = await render(<TripInterruptionDialog tripId="t" onChanged={async () => {}} />);
  await fireEvent.press(ui.getByText('Xe hỏng'));
  await fireEvent.press(ui.getByText('Kết thúc chuyến'));
  await waitFor(() => expect(ui.getByRole('alert')).toBeTruthy());
  expect(mockRouter.replace).not.toHaveBeenCalled();
});
it('recovers a committed breakdown from its authoritative terminal cause', async () => {
  mockMutate.mockRejectedValue(new Error('network'));
  mockQuery.mockResolvedValue({
    data: { tripDetail: { status: 'CANCELLED', cancellationReason: 'VEHICLE_BREAKDOWN' } },
  });
  const ui = await render(<TripInterruptionDialog tripId="t" onChanged={async () => {}} />);
  await fireEvent.press(ui.getByText('Xe hỏng'));
  await fireEvent.press(ui.getByText('Kết thúc chuyến'));
  await waitFor(() =>
    expect(mockRouter.replace).toHaveBeenCalledWith({
      pathname: '/published-trip-detail',
      params: { id: 't' },
    }),
  );
});
