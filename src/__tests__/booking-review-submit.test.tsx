import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import BookingReviewScreen from '../../app/booking/review';

const mockPush = jest.fn();
const mockSubmit = jest.fn(async () => {});
jest.mock('@/hooks/use-booking-review', () => ({
  useBookingReview: () => ({
    validTrip: true,
    trip: {},
    preview: { estimatedTotalAmount: '10000', availableSeatsOnSegment: 1 },
    seats: 1,
    pickup: { label: 'A' },
    dropoff: { label: 'B' },
    submit: mockSubmit,
    router: { push: mockPush, back: jest.fn(), navigate: jest.fn() },
  }),
}));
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
