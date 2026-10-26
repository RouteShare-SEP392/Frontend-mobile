import React from 'react';
import { Pressable, Text } from 'react-native';
import { act, fireEvent, render, renderHook } from '@testing-library/react-native';
import { useTripCompletion } from '@/hooks/use-trip-completion';
const mockMutate = jest.fn();
const mockQuery = jest.fn();
const mockRouter = { replace: jest.fn() };
jest.mock('@apollo/client/react', () => ({
  useApolloClient: () => ({ mutate: mockMutate, query: mockQuery }),
}));
jest.mock('expo-router', () => ({ useRouter: () => mockRouter }));
beforeEach(() => jest.clearAllMocks());
function Screen({ showAction }: { showAction: boolean }) {
  const completion = useTripCompletion('trip');
  return showAction ? (
    <Pressable onPress={() => void completion.complete().catch(() => {})}>
      <Text>Kết thúc</Text>
    </Pressable>
  ) : null;
}
it('navigates after committed completion even when polling has removed the action child', async () => {
  let finish!: () => void;
  mockMutate.mockImplementation(
    () =>
      new Promise<void>((resolve) => {
        finish = resolve;
      }),
  );
  const ui = await render(<Screen showAction />);
  await fireEvent.press(ui.getByText('Kết thúc'));
  await ui.rerender(<Screen showAction={false} />);
  await act(async () => finish());
  expect(mockRouter.replace).toHaveBeenCalledWith({
    pathname: '/trip-reviews',
    params: { tripId: 'trip' },
  });
});
it('reconciles a lost mutation response against authoritative completed trip state', async () => {
  mockMutate.mockRejectedValue(new Error('Network request failed'));
  mockQuery.mockResolvedValue({ data: { tripDetail: { status: 'COMPLETED' } } });
  const r = await renderHook(() => useTripCompletion('trip'));
  await act(async () => {
    await r.result.current.complete();
  });
  expect(mockRouter.replace).toHaveBeenCalledTimes(1);
  expect(r.result.current.error).toBeNull();
});
it('keeps an error and allows retry when completion cannot be confirmed', async () => {
  mockMutate.mockRejectedValue(new Error('Network request failed'));
  mockQuery.mockResolvedValue({ data: { tripDetail: { status: 'IN_PROGRESS' } } });
  const r = await renderHook(() => useTripCompletion('trip'));
  await act(async () => {
    await expect(r.result.current.complete()).rejects.toThrow();
  });
  expect(mockRouter.replace).not.toHaveBeenCalled();
  expect(r.result.current.pending).toBe(false);
  expect(r.result.current.error).toBeTruthy();
});
