import { gql } from '@apollo/client';

export const ME_QUERY = gql`
  query Me {
    me {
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

export interface UserData {
  id: string;
  phone: string;
  email?: string | null;
  fullName: string;
  avatarUrl?: string | null;
  bio?: string | null;
  gender?: string | null;
  dateOfBirth?: string | null;
  role: 'ADMIN' | 'USER';
  status: 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED';
  ratingAsDriver: number;
  ratingAsPassenger: number;
  reviewCountAsDriver?: number;
  reviewCountAsPassenger?: number;
  totalRidesAsDriver: number;
  totalRidesAsPassenger: number;
  isPhoneVerified: boolean;
  isIdentityVerified: boolean;
  isDriverApproved?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MeQueryResult {
  me: UserData;
}
