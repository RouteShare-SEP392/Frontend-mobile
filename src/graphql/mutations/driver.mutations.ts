import { gql } from '@apollo/client';

export const REGISTER_DRIVER_PROFILE = gql`
  mutation RegisterDriverProfile($input: RegisterDriverProfileInput!) {
    registerDriverProfile(input: $input) {
      id
      bio
      experienceYears
      verificationStatus
    }
  }
`;

export const SUBMIT_DRIVER_VERIFICATION = gql`
  mutation SubmitDriverVerification($input: SubmitDriverVerificationInput!) {
    submitDriverVerification(input: $input) {
      id
      type
      licenseClass
      documentNumber
      frontPhotoUrl
      backPhotoUrl
      status
    }
  }
`;

export const CREATE_VEHICLE = gql`
  mutation CreateVehicle($input: CreateVehicleInput!) {
    createVehicle(input: $input) {
      id
      make
      model
      year
      color
      plateNumber
      vehicleType
      seatCapacity
      comfortFeatures
      verificationStatus
      isActive
    }
  }
`;

export const SUBMIT_VEHICLE_VERIFICATION = gql`
  mutation SubmitVehicleVerification($input: SubmitVehicleVerificationInput!) {
    submitVehicleVerification(input: $input) {
      id
      documentType
      documentNumber
      frontPhotoUrl
      backPhotoUrl
      status
    }
  }
`;

export const TOGGLE_VEHICLE_ACTIVE = gql`
  mutation ToggleVehicleActive($vehicleId: ID!) {
    toggleVehicleActive(vehicleId: $vehicleId) {
      id
      isActive
    }
  }
`;
