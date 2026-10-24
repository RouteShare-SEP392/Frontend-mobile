import React from 'react';
import { Alert } from 'react-native';
import { render, fireEvent, act } from '@testing-library/react-native';
import { StartTripButton } from '@/components/active-trip/start-trip-button';
const mockStart = jest.fn(async () => ({ data: { startTrip: { id: 'trip' } } }));
const mockPush = jest.fn();
jest.mock('@apollo/client/react', () => ({ useMutation: () => [mockStart, { loading: false }] }));
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }));
beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(Date, 'now').mockReturnValue(Date.parse('2026-10-23T03:00:00Z'));
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());
it('requires confirmation, starts once and opens the active trip', async () => {
  const ui = await render(
    <StartTripButton tripId="trip" status="PUBLISHED" departureTime="2026-10-23T03:00:00Z" />,
  );
  await fireEvent.press(ui.getByRole('button'));
  expect(mockStart).not.toHaveBeenCalled();
  const buttons = jest.mocked(Alert.alert).mock.calls[0][2]!;
  await act(async () => {
    await buttons[1].onPress!();
  });
  expect(mockStart).toHaveBeenCalledWith({ variables: { tripId: 'trip' } });
  expect(mockPush).toHaveBeenCalledWith({ pathname: '/active-trip', params: { tripId: 'trip' } });
  await ui.unmount();
});
it('does not permit a start at the departure plus 15 minute boundary', async () => {
  const ui = await render(
    <StartTripButton tripId="trip" status="PUBLISHED" departureTime="2026-10-23T02:45:00Z" />,
  );
  await fireEvent.press(ui.getByRole('button'));
  expect(Alert.alert).not.toHaveBeenCalled();
  expect(mockStart).not.toHaveBeenCalled();
  await ui.unmount();
});
