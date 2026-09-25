import { gql } from '@apollo/client';

export const COMPUTE_ROUTE = gql`
  query ComputeRoute($origin: LatLngInput!, $destination: LatLngInput!) {
    computeRoute(origin: $origin, destination: $destination) {
      distanceMeters
      distanceKm
      durationSeconds
      durationMinutes
      polyline
      points {
        latitude
        longitude
      }
    }
  }
`;
