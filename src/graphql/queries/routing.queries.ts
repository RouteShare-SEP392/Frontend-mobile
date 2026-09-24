import { gql } from '@apollo/client';

export const COMPUTE_ROUTE = gql`
  query ComputeRoute($origin: LatLngInput!, $destination: LatLngInput!) {
    computeRoute(origin: $origin, destination: $destination) {
      distanceMeters
      durationSeconds
      polyline {
        latitude
        longitude
      }
    }
  }
`;
