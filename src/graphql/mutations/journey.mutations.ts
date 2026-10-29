import { gql } from '@apollo/client';
export const CONFIRM_BOOKING_RECEIPT = gql`
  mutation ConfirmBookingReceipt($bookingId: ID!) {
    confirmBookingReceipt(bookingId: $bookingId) {
      bookingId
      fareStatus
      totalAmount
      collectionState
      receiptConfirmedAt
      exemptionReason
    }
  }
`;
export const REPORT_BOOKING_UNPAID = gql`
  mutation ReportBookingUnpaid($bookingId: ID!, $note: String) {
    reportBookingUnpaid(bookingId: $bookingId, note: $note) {
      bookingId
      fareStatus
      totalAmount
      collectionState
      receiptConfirmedAt
      exemptionReason
    }
  }
`;
export const PROPOSE_EARLY_DROPOFF = gql`
  mutation ProposeEarlyDropoff(
    $bookingId: ID!
    $latitude: Float!
    $longitude: Float!
    $reason: String
  ) {
    proposeEarlyDropoff(
      bookingId: $bookingId
      latitude: $latitude
      longitude: $longitude
      reason: $reason
    ) {
      id
      revision
      totalAmount
      remainingObligationAmount
      passengerAccepted
    }
  }
`;
export const ACCEPT_EARLY_DROPOFF = gql`
  mutation AcceptEarlyDropoff($quoteId: ID!, $revision: String!) {
    acceptEarlyDropoff(quoteId: $quoteId, revision: $revision) {
      id
      revision
      passengerAccepted
    }
  }
`;
export const COMPLETE_EARLY_DROPOFF = gql`
  mutation CompleteEarlyDropoff($quoteId: ID!, $revision: String!) {
    completeEarlyDropoff(quoteId: $quoteId, revision: $revision) {
      bookingId
      fareStatus
      totalAmount
      collectionState
    }
  }
`;
export const INTERRUPT_TRIP_BREAKDOWN = gql`
  mutation InterruptTripForBreakdown($tripId: ID!, $explanation: String) {
    interruptTripForBreakdown(tripId: $tripId, explanation: $explanation)
  }
`;
export const BOARDING_CODE_QUERY = gql`
  query BoardingCode($bookingId: ID!) {
    boardingCode(bookingId: $bookingId)
  }
`;
export const JOURNEY_MUTATIONS = {
  ARRIVE_PICKUP: gql`
    mutation ArriveAtPickup($bookingId: ID!) {
      arriveAtPickup(bookingId: $bookingId)
    }
  `,
  BOARD: gql`
    mutation BoardBooking($bookingId: ID!, $code: String!) {
      boardBooking(bookingId: $bookingId, code: $code)
    }
  `,
  ALIGHT: gql`
    mutation AlightBooking($bookingId: ID!) {
      alightBooking(bookingId: $bookingId)
    }
  `,
  ABSENCE: gql`
    mutation ReportPassengerAbsence($bookingId: ID!, $explanation: String) {
      reportPassengerAbsence(bookingId: $bookingId, explanation: $explanation)
    }
  `,
  ARRIVE_REST: gql`
    mutation ArriveAtRest($tripId: ID!, $stopId: ID!) {
      arriveAtRest(tripId: $tripId, stopId: $stopId)
    }
  `,
  DEPART_REST: gql`
    mutation DepartRest($tripId: ID!, $stopId: ID!) {
      departRest(tripId: $tripId, stopId: $stopId)
    }
  `,
  COMPLETE: gql`
    mutation CompleteTrip($tripId: ID!) {
      completeTrip(tripId: $tripId)
    }
  `,
};
