import { gql } from '@apollo/client';

export const REQUEST_BOOKING_MUTATION = gql`
  mutation RequestBooking($input: RequestBookingInput!) {
    requestBooking(input: $input) {
      id
      bookingCode
      tripId
      seatsBooked
      totalAmount
      status
      confirmedAt
      createdAt
      pickupStop {
        id
        stopName
        stopAddress
      }
      dropoffStop {
        id
        stopName
        stopAddress
      }
    }
  }
`;

export const RESPOND_BOOKING_MUTATION = gql`
  mutation RespondBooking($input: RespondBookingInput!) {
    respondBooking(input: $input) {
      id
      bookingCode
      status
      confirmedAt
      cancellationReason
    }
  }
`;

export const CANCEL_BOOKING_MUTATION = gql`
  mutation CancelBooking($input: CancelBookingInput!) {
    cancelBooking(input: $input) {
      id
      bookingCode
      status
      cancelledAt
      cancellationReason
    }
  }
`;

export const START_TRIP_MUTATION = gql`
  mutation StartTrip($tripId: ID!) {
    startTrip(tripId: $tripId) {
      id
      status
    }
  }
`;

export const COMPLETE_TRIP_MUTATION = gql`
  mutation CompleteTrip($tripId: ID!) {
    completeTrip(tripId: $tripId) {
      id
      status
    }
  }
`;

export const CONFIRM_PICKUP_MUTATION = gql`
  mutation ConfirmPickup($bookingId: ID!) {
    confirmPickup(bookingId: $bookingId) {
      id
      status
    }
  }
`;

export const CONFIRM_DROPOFF_MUTATION = gql`
  mutation ConfirmDropoff($bookingId: ID!) {
    confirmDropoff(bookingId: $bookingId) {
      id
      status
      completedAt
    }
  }
`;
