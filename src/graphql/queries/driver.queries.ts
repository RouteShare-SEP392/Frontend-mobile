import { gql } from '@apollo/client';

export const GET_PRESIGNED_UPLOAD_URL = gql`
  query GetPresignedUploadUrl($input: PresignedUrlInput!) {
    getPresignedUploadUrl(input: $input) {
      uploadUrl
      fileUrl
      key
      expiresInSeconds
    }
  }
`;

export const GET_MY_DRIVER_PROFILE = gql`
  query GetMyDriverProfile {
    myDriverProfile {
      id
      bio
      experienceYears
      verificationStatus
      verifiedAt
      rejectionReason
      verifications {
        id
        type
        licenseClass
        documentNumber
        frontPhotoUrl
        backPhotoUrl
        status
        rejectReason
      }
    }
  }
`;

export const GET_MY_VEHICLES = gql`
  query GetMyVehicles {
    myVehicles {
      id
      make
      model
      year
      color
      plateNumber
      vehicleType
      seatCapacity
      photoUrl
      comfortFeatures
      verificationStatus
      verifiedAt
      rejectReason
      isActive
      verifications {
        id
        documentType
        documentNumber
        frontPhotoUrl
        backPhotoUrl
        status
        rejectReason
      }
    }
  }
`;

export interface PresignedUrlData {
  uploadUrl: string;
  fileUrl: string;
  key: string;
  expiresInSeconds: number;
}

export interface DriverVerificationItem {
  id: string;
  type: 'IDENTITY_CARD' | 'DRIVER_LICENSE';
  licenseClass?: string | null;
  documentNumber: string;
  frontPhotoUrl: string;
  backPhotoUrl?: string | null;
  status: 'NOT_SUBMITTED' | 'PENDING' | 'APPROVED' | 'REJECTED';
  rejectReason?: string | null;
}

export interface DriverProfileData {
  id: string;
  bio?: string | null;
  experienceYears: number;
  verificationStatus: 'NOT_SUBMITTED' | 'PENDING' | 'APPROVED' | 'REJECTED';
  verifiedAt?: string | null;
  rejectionReason?: string | null;
  verifications?: DriverVerificationItem[];
}

export interface VehicleVerificationItem {
  id: string;
  documentType: string;
  documentNumber: string;
  frontPhotoUrl: string;
  backPhotoUrl?: string | null;
  status: 'NOT_SUBMITTED' | 'PENDING' | 'APPROVED' | 'REJECTED';
  rejectReason?: string | null;
}

export interface VehicleItem {
  id: string;
  make: string;
  model: string;
  year?: number | null;
  color: string;
  plateNumber: string;
  vehicleType: 'CAR_4_SEATS' | 'CAR_7_SEATS' | 'MOTORBIKE';
  seatCapacity: number;
  photoUrl?: string | null;
  comfortFeatures?: string[];
  verificationStatus: 'NOT_SUBMITTED' | 'PENDING' | 'APPROVED' | 'REJECTED';
  verifiedAt?: string | null;
  rejectReason?: string | null;
  isActive: boolean;
  verifications?: VehicleVerificationItem[];
}
