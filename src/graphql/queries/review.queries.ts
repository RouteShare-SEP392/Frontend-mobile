import { gql } from '@apollo/client';
export const MY_REVIEWS = gql`
  query MyReviews($first: Int = 20, $after: String, $bookingId: ID) {
    myReviews(first: $first, after: $after, bookingId: $bookingId) {
      items {
        id
        bookingId
        tripId
        role
        revieweeName
        rating
        feedbackCodes
        comment
        createdAt
        plannedPickupTime
        pickupLabel
        dropoffLabel
        seats
      }
      hasNextPage
      endCursor
    }
  }
`;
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
  query MyReviewInvitations($bookingId: ID) {
    myReviewInvitations(bookingId: $bookingId) {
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
      revieweeAvatarUrl
      submittedReview {
        rating
        feedbackCodes
        comment
      }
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
