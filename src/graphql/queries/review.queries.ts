import { gql } from '@apollo/client';
const FIELDS = gql`
  fragment ReviewOpportunityFields on ReviewOpportunity {
    invitationId
    bookingId
    tripId
    role
    revieweeName
    seats
    pickupLabel
    dropoffLabel
    canReview
    alreadyReviewed
  }
`;
export const MY_REVIEW_INVITATIONS = gql`
  query MyReviewInvitations {
    myReviewInvitations {
      ...ReviewOpportunityFields
    }
  }
  ${FIELDS}
`;
export const BOOKING_REVIEW_STATE = gql`
  query BookingReviewState($bookingId: ID!) {
    bookingReviewState(bookingId: $bookingId) {
      ...ReviewOpportunityFields
    }
  }
  ${FIELDS}
`;
export const TRIP_REVIEW_CANDIDATES = gql`
  query TripReviewCandidates($tripId: ID!) {
    tripReviewCandidates(tripId: $tripId) {
      ...ReviewOpportunityFields
    }
  }
  ${FIELDS}
`;
export const ACK_REVIEW_INVITATION = gql`
  mutation AcknowledgeReviewInvitation($invitationId: ID!) {
    acknowledgeReviewInvitation(invitationId: $invitationId)
  }
`;
export const SUBMIT_PASSENGER_REVIEW = gql`
  mutation SubmitPassengerReview($input: ReviewEntryInput!) {
    submitPassengerReview(input: $input)
  }
`;
export const SUBMIT_DRIVER_REVIEWS = gql`
  mutation SubmitDriverReviews($input: DriverReviewsInput!) {
    submitDriverReviews(input: $input)
  }
`;
