import { gql } from '@apollo/client';

export const CREATE_REVIEW_MUTATION = gql`
  mutation CreateReview($input: CreateReviewInput!) {
    createReview(input: $input) {
      id
      tripId
      bookingId
      rating
      comment
      createdAt
    }
  }
`;

export const TRIP_REVIEWS_QUERY = gql`
  query TripReviews($tripId: ID!) {
    tripReviews(tripId: $tripId) {
      id
      rating
      comment
      createdAt
      reviewer {
        id
        fullName
        avatarUrl
      }
    }
  }
`;

export const USER_REVIEWS_QUERY = gql`
  query UserReviews($userId: ID!) {
    userReviews(userId: $userId) {
      id
      rating
      comment
      createdAt
      reviewer {
        id
        fullName
        avatarUrl
      }
    }
  }
`;
