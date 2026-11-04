import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import BookingReviewScreen from '../../app/booking/review';
import { useEmergencyContactsStore } from '@/stores/use-emergency-contacts-store';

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

beforeEach(() => jest.clearAllMocks());

it('sends the user to add a contact instead of booking when they have none', async () => {
  useEmergencyContactsStore.setState({ contacts: [] });
  await render(<BookingReviewScreen />);
  await fireEvent.press(screen.getByLabelText('Gửi yêu cầu đặt chỗ'));
  expect(mockSubmit).not.toHaveBeenCalled();
  expect(mockPush).toHaveBeenCalledWith({
    pathname: '/emergency-contacts',
    params: { required: '1' },
  });
});

it('books normally once a contact exists', async () => {
  useEmergencyContactsStore.getState().resetContacts();
  await render(<BookingReviewScreen />);
  await fireEvent.press(screen.getByLabelText('Gửi yêu cầu đặt chỗ'));
  expect(mockSubmit).toHaveBeenCalledTimes(1);
  expect(mockPush).not.toHaveBeenCalled();
});
