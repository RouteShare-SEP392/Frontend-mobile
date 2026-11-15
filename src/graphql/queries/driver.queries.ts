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
      suspendedUntil
      verifications {
        id
        type
        licenseClass
        documentNumber
        frontPhotoUrl
        backPhotoUrl
        status
        rejectReason
        createdAt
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
        createdAt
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

export type VerificationStatus = 'NOT_SUBMITTED' | 'PENDING' | 'APPROVED' | 'REJECTED';
export type DriverDocumentType = 'IDENTITY_CARD' | 'DRIVER_LICENSE';
export type VehicleType = 'CAR_4_SEATS' | 'CAR_7_SEATS' | 'MOTORBIKE';

export interface DriverVerificationItem {
  id: string;
  type: DriverDocumentType;
  licenseClass?: string | null;
  documentNumber: string;
  frontPhotoUrl: string;
  backPhotoUrl?: string | null;
  status: VerificationStatus;
  rejectReason?: string | null;
  createdAt?: string;
  /**
   * Not requested from the backend yet (no API field). Kept optional so the UI can show
   * issue/expiry dates and the "Sắp hết hạn" pill as soon as the API provides them.
   */
  issuedAt?: string | null;
  expiresAt?: string | null;
}

export interface DriverProfileData {
  id: string;
  bio?: string | null;
  experienceYears: number;
  verificationStatus: VerificationStatus;
  verifiedAt?: string | null;
  rejectionReason?: string | null;
  suspendedUntil?: string | null;
  verifications?: DriverVerificationItem[];
}

export interface VehicleVerificationItem {
  id: string;
  documentType: string;
  documentNumber: string;
  frontPhotoUrl: string;
  backPhotoUrl?: string | null;
  status: VerificationStatus;
  rejectReason?: string | null;
  createdAt?: string;
}

export interface VehicleItem {
  id: string;
  make: string;
  model: string;
  year?: number | null;
  color: string;
  plateNumber: string;
  vehicleType: VehicleType;
  seatCapacity: number;
  photoUrl?: string | null;
  comfortFeatures?: string[];
  verificationStatus: VerificationStatus;
  verifiedAt?: string | null;
  rejectReason?: string | null;
  isActive: boolean;
  verifications?: VehicleVerificationItem[];
}
