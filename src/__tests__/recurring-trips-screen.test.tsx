import React from 'react';
import { Alert } from 'react-native';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import RecurringTripsScreen from '../../app/recurring-trips';
import { recurringDayKeys } from '@/lib/recurring-trips';
import { useRecurringTripsStore } from '@/stores/use-recurring-trips-store';

const mockQuery = jest.fn();
const mockClient = { query: mockQuery };
jest.mock('@apollo/client/react', () => ({ useApolloClient: () => mockClient }));
jest.mock('expo-router', () => ({
  useRouter: () => ({ back: jest.fn() }),
  useFocusEffect: (callback: () => void) =>
    jest.requireActual('react').useEffect(callback, [callback]),
}));

const seed = (days: string[]) =>
  useRecurringTripsStore.getState().addSeries({
    originLabel: 'Quận 1, TP.HCM',
    destinationLabel: 'FPT, TP.HCM',
    days,
    time: '07:30',
    durationMs: 3600000,
    skippedDayKeys: [],
    trips: [],
  });

beforeEach(() => {
  useRecurringTripsStore.getState().resetSeries();
  mockQuery.mockReset().mockResolvedValue({ data: { myPublishedTrips: [] } });
});

it('generates due trips on open and says the trips are simulated', async () => {
  seed(['T2']);
  await render(<RecurringTripsScreen />);
  expect(screen.getByText(/Bản mô phỏng/)).toBeTruthy();
  await waitFor(() =>
    expect(useRecurringTripsStore.getState().series[0].trips.map((t) => t.dayKey)).toEqual(
      recurringDayKeys(['T2']),
    ),
  );
  expect(screen.getByText('Quận 1 → FPT')).toBeTruthy();
});

it('generates nothing when published trips cannot be checked', async () => {
  mockQuery.mockRejectedValue(new Error('network'));
  seed(['T2']);
  await render(<RecurringTripsScreen />);
  await act(async () => {});
  expect(useRecurringTripsStore.getState().series[0].trips).toEqual([]);
});

it('stops a series only after confirmation', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  seed(['T2']);
  await render(<RecurringTripsScreen />);
  await fireEvent.press(screen.getByLabelText('Dừng chuỗi chuyến'));
  expect(useRecurringTripsStore.getState().series[0].status).toBe('ACTIVE');
  await act(async () => alert.mock.calls[0][2]?.[1].onPress?.());
  expect(useRecurringTripsStore.getState().series[0].status).toBe('STOPPED');
  expect(screen.getByText(/Đã dừng/)).toBeTruthy();
  alert.mockRestore();
});
