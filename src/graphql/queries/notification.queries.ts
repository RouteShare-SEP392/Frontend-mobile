import { gql } from '@apollo/client';

export const MY_NOTIFICATIONS_QUERY = gql`
  query MyNotifications($first: Int = 20, $after: String) {
    myNotifications(first: $first, after: $after) {
      items {
        id
        bookingId
        notificationType
        tripId
        recurringTemplateId
        recurringManagementId
        supportCaseId
        recurringEnrollmentId
        title
        body
        expiresAt
        createdAt
        readAt
      }
      hasNextPage
      endCursor
    }
  }
`;

export const MARK_NOTIFICATION_READ_MUTATION = gql`
  mutation MarkNotificationRead($id: ID!) {
    markNotificationRead(id: $id) {
      id
      bookingId
      notificationType
      tripId
      recurringTemplateId
      recurringManagementId
      supportCaseId
      recurringEnrollmentId
      title
      body
      expiresAt
      createdAt
      readAt
    }
  }
`;
