import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import BookingReviewScreen from '../../app/booking/review';

let mockDetail = false;
const mockPush = jest.fn();
const mockSubmit = jest.fn(async () => {});
jest.mock('@/hooks/use-booking-review', () => ({
  useBookingReview: () => ({
    viewOption: mockDetail,
    validTrip: true,
    trip: {},
    preview: { estimatedTotalAmount: '10000', availableSeatsOnSegment: 1 },
    seats: 1,
    selectWallet: jest.fn(),
    pickup: { label: 'A' },
    dropoff: { label: 'B' },
    submit: mockSubmit,
    router: { push: mockPush, back: jest.fn(), navigate: jest.fn() },
  }),
}));
jest.mock('@/components/map/map-picker-modal.shared', () => ({ MapPickerModal: () => null }));
jest.mock('@/components/booking/booking-journey-map', () => ({ BookingJourneyMap: () => null }));
jest.mock('@/components/booking/booking-journey-timeline', () => ({
  BookingJourneyTimeline: () => null,
}));
jest.mock('@/components/booking/booking-driver-card', () => ({ BookingDriverCard: () => null }));

beforeEach(() => {
  jest.clearAllMocks();
});

it('submits a booking without an emergency contact', async () => {
  await render(<BookingReviewScreen />);
  await fireEvent.press(screen.getByLabelText('Gửi yêu cầu đặt chỗ'));
  expect(mockSubmit).toHaveBeenCalledTimes(1);
  expect(mockPush).not.toHaveBeenCalled();
});

it('opens payment choices without submitting and books directly from the itinerary', async () => {
  mockDetail = true;
  try {
    await render(<BookingReviewScreen />);
    await fireEvent.press(screen.getByLabelText('Phương thức thanh toán: Tiền mặt'));
    await fireEvent.press(screen.getByLabelText('Tiền mặt'));
    expect(mockSubmit).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByLabelText('Gửi yêu cầu đặt chỗ'));
    expect(mockSubmit).toHaveBeenCalledTimes(1);
  } finally {
    mockDetail = false;
  }
});
