import { pendingRequests, requests } from '@/lib/pending-booking-requests';
import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { BookingRecovery } from '@/components/booking/booking-recovery';
const a = 'b7ddc675-14a0-49c7-8366-1fedae486d10',
  b = a.replace('10', '11');
it('preserves multiple requests across restart and isolates accounts and late responses', async () => {
  const store = new Map<string, string>();
  const storage = {
    getItemAsync: async (k: string) => store.get(k) ?? null,
    setItemAsync: async (k: string, v: string) => {
      store.set(k, v);
    },
  };
  const first = pendingRequests(storage);
  await Promise.all([first.add('alice', a), first.add('alice', b), first.add('alice', a)]);
  const next = pendingRequests(storage);
  expect(await next.list('bob')).toEqual([]);
  expect(await next.list('alice')).toEqual([a, b]);
  expect(
    await next.lookup(
      a,
      async () => null,
      () => true,
    ),
  ).toBeNull();
  expect(
    await next.lookup(
      a,
      async () => 'saved',
      () => false,
    ),
  ).toBeUndefined();
  await expect(
    next.lookup(
      a,
      async () => {
        throw Error('offline');
      },
      () => true,
    ),
  ).rejects.toThrow();
  expect(
    await next.lookup(
      a,
      async () => 'saved',
      () => true,
    ),
  ).toBe('saved');
  expect(await next.list('alice')).toEqual([a, b]);
  await next.remove('alice', a);
  expect(await next.list('alice')).toEqual([b]);
  storage.setItemAsync = async () => {
    throw Error('full');
  };
  await expect(next.add('alice', a)).rejects.toThrow();
});

const mockQuery = jest.fn();
const mockClient = { query: mockQuery };
const mockPush = jest.fn();
jest.mock('@apollo/client/react', () => ({ useApolloClient: () => mockClient }));
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }));
jest.setTimeout(30000);
afterEach(() => {
  jest.restoreAllMocks();
  mockQuery.mockReset();
});
it('waits for explicit handoff after a missing row becomes visible', async () => {
  jest.spyOn(requests, 'list').mockResolvedValue([a]);
  const remove = jest.spyOn(requests, 'remove').mockResolvedValue(undefined);
  mockQuery
    .mockResolvedValueOnce({ data: { myBookingIdByRequest: null } })
    .mockResolvedValueOnce({ data: { myBookingIdByRequest: 'saved' } });
  const view = await render(<BookingRecovery owner="alice" />);
  await fireEvent.press(await view.findByText('Kiểm tra lại'));
  const action = await view.findByText('Xem đặt chỗ');
  expect(mockPush).not.toHaveBeenCalled();
  expect(remove).not.toHaveBeenCalled();
  await fireEvent.press(action);
  expect(mockPush).toHaveBeenCalledWith({ pathname: '/booking/[id]', params: { id: 'saved' } });
  expect(remove).toHaveBeenCalledWith('alice', a);
});
it('requires an explicit warned dismissal after an unavailable lookup', async () => {
  jest.spyOn(requests, 'list').mockResolvedValue([a]);
  const remove = jest.spyOn(requests, 'remove').mockResolvedValue(undefined);
  mockQuery.mockRejectedValueOnce(Error('offline'));
  const view = await render(<BookingRecovery owner="alice" />);
  await fireEvent.press(await view.findByText('Bỏ nhắc yêu cầu này'));
  expect(remove).not.toHaveBeenCalled();
  await fireEvent.press(view.getByText('Xác nhận bỏ nhắc'));
  await waitFor(() => expect(remove).toHaveBeenCalledWith('alice', a));
});

it('ignores the previous owner lookup when the account changes', async () => {
  let complete!: (value: unknown) => void;
  jest.spyOn(requests, 'list').mockImplementation(async (owner) => (owner === 'alice' ? [a] : []));
  mockQuery.mockReturnValueOnce(
    new Promise((resolve) => {
      complete = resolve;
    }),
  );
  const view = await render(<BookingRecovery key="alice" owner="alice" />);
  await waitFor(() => expect(mockQuery).toHaveBeenCalled());
  await view.rerender(<BookingRecovery key="bob" owner="bob" />);
  complete({ data: { myBookingIdByRequest: 'private' } });
  await view.rerender(<BookingRecovery key="bob" owner="bob" />);
  expect(view.queryByText('Xem đặt chỗ')).toBeNull();
});
