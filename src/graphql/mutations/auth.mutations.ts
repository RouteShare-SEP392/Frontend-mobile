import { gql } from '@apollo/client';

export const SYNC_CURRENT_USER = gql`
  mutation SyncCurrentUser($token: String, $password: String) {
    syncCurrentUser(token: $token, password: $password) {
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
