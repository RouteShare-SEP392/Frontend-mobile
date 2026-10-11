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

export const PREVIEW_ROUTE_QUERY = COMPUTE_ROUTE;
export const COMPUTE_ROUTE_QUERY = COMPUTE_ROUTE;

export const PREVIEW_TRIP_ROUTE_QUERY = gql`
  query PreviewTripRoute($input: PreviewTripRouteInput!) {
    previewTripRoute(input: $input) {
      distanceMeters
      distanceKm
      durationSeconds
      durationMinutes
      polyline
      maxStopWaitMinutes
      estimatedArrivalTime
      totalDurationMinutes
      points {
        latitude
        longitude
      }
      legs {
        sequenceOrder
        distanceMeters
        durationSeconds
        polyline
        points {
          latitude
          longitude
        }
      }
      stops {
        sequenceOrder
        plannedArrivalTime
        plannedDepartureTime
      }
    }
  }
`;
