import { gql } from '@apollo/client';
export interface TripChangeResult {
  operationId: string;
  tripId: string;
  revision: number;
  replacementTripId?: string | null;
}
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
