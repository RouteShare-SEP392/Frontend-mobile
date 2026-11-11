import { act, renderHook } from '@testing-library/react-native';
import { useRecurringAction } from '@/hooks/use-recurring-action';
import {
  CANCEL_RECURRING_BOOKINGS,
  STOP_RECURRING_ENROLLMENT,
} from '@/graphql/recurring/recurring-enrollments';
const mockMutate = jest.fn();
let mockUser = 'passenger';
jest.mock('@apollo/client/react', () => ({ useApolloClient: () => ({ mutate: mockMutate }) }));
jest.mock('@/context/auth.context', () => ({ useAuth: () => ({ user: { id: mockUser } }) }));
jest.mock('expo-crypto', () => ({ randomUUID: () => 'stable-request' }));
beforeEach(() => {
  mockMutate.mockReset();
  mockUser = 'passenger';
});

it('keeps the reviewed cancellation request when an individual outcome is unavailable', async () => {
  const response = (state: 'UNAVAILABLE' | 'CANCELLED') => ({
    data: {
      cancelRecurringBookings: {
        enrollmentId: 'e',
        stopped: true,
        outcomes: [{ bookingId: 'b', state }],
      },
    },
  });
  mockMutate
    .mockResolvedValueOnce(response('UNAVAILABLE'))
    .mockResolvedValueOnce(response('CANCELLED'));
  const { result } = await renderHook(() => useRecurringAction('cancel:e'));
  await act(async () => {
    await result.current.run(CANCEL_RECURRING_BOOKINGS, 'cancelRecurringBookings', {
      enrollmentId: 'e',
      previewToken: 'preview',
      bookingIds: ['b'],
    });
  });
  expect(result.current.uncertain).toBe(true);
  await act(async () => {
    await result.current.retry();
  });
  expect(mockMutate.mock.calls[1][0].variables).toEqual(mockMutate.mock.calls[0][0].variables);
  expect(result.current.uncertain).toBe(false);
});
it('retries uncertainty with the same authority and request identity and clears it on account change', async () => {
  mockMutate
    .mockRejectedValueOnce(new Error('lost response'))
    .mockResolvedValueOnce({ data: { stopRecurringEnrollment: { id: 'e', status: 'STOPPED' } } });
  const { result, rerender } = await renderHook(() => useRecurringAction('e'));
  await act(async () => {
    await result.current.run(STOP_RECURRING_ENROLLMENT, 'stopRecurringEnrollment', {
      enrollmentId: 'e',
      expectedVersion: 2,
    });
  });
  expect(result.current.uncertain).toBe(true);
  await act(async () => {
    await result.current.retry();
  });
  expect(mockMutate.mock.calls[0][0].variables).toEqual(mockMutate.mock.calls[1][0].variables);
  expect(result.current.uncertain).toBe(false);
  mockUser = 'other';
  await rerender(undefined);
  await act(async () => {
    await result.current.retry();
  });
  expect(mockMutate).toHaveBeenCalledTimes(2);
});
