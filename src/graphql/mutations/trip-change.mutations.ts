import { gql } from '@apollo/client';
export interface TripPublishInput {
  vehicleId: string;
  departureTime: string;
  totalSeatsOffered: number;
  costPerKm: number;
  luggageAllowed?: string;
  isInstantBooking?: boolean;
  driverNotes?: string;
  baselineRouteId?: string;
  origin: { stopName: string; stopAddress: string; latitude: number; longitude: number };
  destination: { stopName: string; stopAddress: string; latitude: number; longitude: number };
  waypoints?: {
    stopName: string;
    stopAddress: string;
    latitude: number;
    longitude: number;
    plannedDepartureTime?: string;
  }[];
}
export interface TripChangeInput {
  tripId: string;
  expectedRevision: number;
  departureTime: string;
  route?: TripPublishInput;
}
export interface TripChangePreview {
  tripId: string;
  revision: number;
  originalDepartureTime: string;
  previousDepartureTime: string;
  proposedDepartureTime: string;
  toleranceMinutes: number;
  pendingCount: number;
  confirmedCount: number;
  requiresReplacement: boolean;
  reasonCode: string;
  previewFingerprint: string;
}
export interface TripChangeResult {
  operationId: string;
  tripId: string;
  revision: number;
  replacementTripId?: string | null;
}
export const PREVIEW_TRIP_CHANGE = gql`
  query PreviewTripChange($input: PreviewTripChangeInput!) {
    previewTripChange(input: $input) {
      tripId
      revision
      originalDepartureTime
      previousDepartureTime
      proposedDepartureTime
      toleranceMinutes
      pendingCount
      confirmedCount
      requiresReplacement
      reasonCode
      previewFingerprint
    }
  }
`;
export const CHANGE_DRIVER_TRIP = gql`
  mutation ChangeDriverTrip($input: ChangeTripInput!) {
    changeDriverTrip(input: $input) {
      operationId
      tripId
      revision
      replacementTripId
    }
  }
`;
export const CANCEL_DRIVER_TRIP = gql`
  mutation CancelDriverTrip($input: CancelDriverTripInput!) {
    cancelDriverTrip(input: $input) {
      operationId
      tripId
      revision
      replacementTripId
    }
  }
`;
