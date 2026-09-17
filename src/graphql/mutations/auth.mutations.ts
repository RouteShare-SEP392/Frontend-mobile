import { gql } from '@apollo/client';

export const SYNC_CURRENT_USER = gql`
  mutation SyncCurrentUser($token: String) {
    syncCurrentUser(token: $token) {
      id
      clerkId
      email
      phoneNumber
      role
      status
      profile {
        id
        fullName
        avatarUrl
      }
      createdAt
      updatedAt
    }
  }
`;
