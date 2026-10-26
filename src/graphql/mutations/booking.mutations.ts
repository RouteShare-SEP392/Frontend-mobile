import { gql } from '@apollo/client';
import { BOOKING_FIELDS } from '@/graphql/queries/booking.queries';

export const CREATE_BOOKING_MUTATION = gql`
  mutation CreateBooking($input: CreateBookingInput!) {
    createBooking(input: $input) {
      ...BookingFields
    }
  }
  ${BOOKING_FIELDS}
`;

export const CONFIRM_BOOKING_MUTATION = gql`
  mutation ConfirmBooking($id: ID!) {
    confirmBooking(id: $id) {
      ...BookingFields
    }
  }
  ${BOOKING_FIELDS}
`;

export const REJECT_BOOKING_MUTATION = gql`
  mutation RejectBooking($id: ID!, $explanation: String) {
    rejectBooking(id: $id, explanation: $explanation) {
      ...BookingFields
    }
  }
  ${BOOKING_FIELDS}
`;

export const CANCEL_BOOKING_MUTATION = gql`
  mutation CancelBooking($id: ID!, $explanation: String) {
    cancelBooking(id: $id, explanation: $explanation) {
      ...BookingFields
    }
  }
  ${BOOKING_FIELDS}
`;
