import { gql } from '@apollo/client';

export const UPDATE_PROFILE = gql`
  mutation UpdateProfile($input: UpdateProfileInput!) {
    updateProfile(input: $input) {
      id
      phone
      email
      fullName
      avatarUrl
      bio
      gender
      dateOfBirth
      role
      status
      ratingAsDriver
      reviewCountAsDriver
      ratingAsPassenger
      reviewCountAsPassenger
      totalRidesAsDriver
      totalRidesAsPassenger
      isPhoneVerified
      isIdentityVerified
      isDriverApproved
      createdAt
      updatedAt
    }
  }
`;

export interface UpdateProfileInput {
  fullName?: string;
  avatarUrl?: string;
  bio?: string;
  dateOfBirth?: string | null;
  gender?: 'MALE' | 'FEMALE' | 'OTHER' | null;
}
