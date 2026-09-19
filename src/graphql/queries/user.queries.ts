import { gql } from '@apollo/client';

export const ME_QUERY = gql`
  query Me {
    me {
      id
      clerkId
      email
      phoneNumber
      role
      status
      createdAt
      updatedAt
      profile {
        id
        fullName
        avatarUrl
        bio
        gender
        dateOfBirth
        createdAt
        updatedAt
      }
    }
  }
`;

export interface UserProfileData {
  id: string;
  fullName: string;
  avatarUrl?: string | null;
  bio?: string | null;
  gender?: string | null;
  dateOfBirth?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserData {
  id: string;
  clerkId?: string | null;
  email?: string | null;
  phoneNumber?: string | null;
  role: 'PASSENGER' | 'DRIVER' | 'ADMIN';
  status: 'ACTIVE' | 'PENDING_VERIFICATION' | 'SUSPENDED';
  createdAt: string;
  updatedAt: string;
  profile?: UserProfileData | null;
}

export interface MeQueryResult {
  me: UserData;
}
