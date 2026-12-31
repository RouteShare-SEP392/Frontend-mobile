import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { MeetingPointEditor } from '@/components/booking/meeting-point-editor';
import type { MapPickerProps } from '@/components/map/map-picker-modal.shared';

const mockQuery = jest.fn();
let mockPicker: MapPickerProps;
jest.mock('@apollo/client/react', () => ({ useApolloClient: () => ({ query: mockQuery }) }));
jest.mock('@/components/map/map-picker-modal.shared', () => ({
  MapPickerModal: (props: MapPickerProps) => {
    mockPicker = props;
    return props.meeting?.details ?? null;
  },
}));
jest.mock('@/lib/stored-trip-itinerary', () => ({
  storedTripMap: () => ({
    route: {
      polyline: [
        { latitude: 10, longitude: 106 },
        { latitude: 11, longitude: 107 },
      ],
    },
  }),
}));

it('discards stale map responses and applies only the explicitly accepted server point', async () => {
  const preview = {
    tripId: 'trip',
    seatsBooked: 1,
    pickupTripLegId: 'leg',
    dropoffTripLegId: 'leg',
    pickupFraction: '0.1',
    dropoffFraction: '0.9',
    pickupLatitude: 10,
    pickupLongitude: 106,
    dropoffLatitude: 11,
    dropoffLongitude: 107,
    plannedPickupTime: '2030-01-01T01:00:00Z',
    plannedDropoffTime: '2030-01-01T02:00:00Z',
    estimatedTotalAmount: '12000',
  };
  const next = {
    ...preview,
    pickupFraction: '0.25',
    pickupLatitude: 10.25,
    pickupLongitude: 106.25,
  };
  const applyMapEdit = jest.fn();
  const review = { applyMapEdit, previewInput: { pickup: { latitude: 10, longitude: 106 } } };
  const pin = { label: 'Điểm mới', latitude: 10.251, longitude: 106.251 };
  await render(
    <MeetingPointEditor trip={{} as never} review={review as never} preview={preview as never} />,
  );
  await fireEvent.press(screen.getByText('Đổi điểm đón'));
  let resolve!: (value: unknown) => void;
  mockQuery.mockReturnValueOnce(
    new Promise((done) => {
      resolve = done;
    }),
  );
  await act(async () => {
    void mockPicker.onConfirm(pin);
  });
  await act(async () => {
    mockPicker.meeting?.onMove();
    resolve({ data: { bookingPreview: next } });
  });
  expect(mockPicker.meeting?.marker).toBeUndefined();
  mockQuery.mockResolvedValue({ data: { bookingPreview: next } });
  await act(async () => {
    await mockPicker.onConfirm(pin);
  });
  expect(mockPicker.meeting?.marker?.latitude).toBe(10.25);
  expect(applyMapEdit).not.toHaveBeenCalled();
  await act(async () => mockPicker.onClose());
  expect(applyMapEdit).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByText('Đổi điểm đón'));
  await act(async () => {
    await mockPicker.onConfirm(pin);
  });
  await act(async () => {
    await mockPicker.onConfirm(pin);
  });
  expect(applyMapEdit).toHaveBeenCalledWith(next);
  expect(applyMapEdit).toHaveBeenCalledTimes(1);
});
