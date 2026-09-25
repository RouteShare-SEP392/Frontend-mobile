import { gql } from '@apollo/client';

export const SEARCH_PLACES_QUERY = gql`
  query SearchPlaces($query: String!, $limit: Int) {
    searchPlaces(query: $query, limit: $limit) {
      placeId
      label
      shortLabel
      latitude
      longitude
      city
      district
    }
  }
`;

export const PREVIEW_ROUTE_QUERY = gql`
  query PreviewRoute($origin: LatLngInput!, $destination: LatLngInput!) {
    computeRoute(origin: $origin, destination: $destination) {
      distanceMeters
      distanceKm
      durationSeconds
      durationMinutes
      polyline
    }
  }
`;

export const PLACE_DETAIL_QUERY = gql`
  query PlaceDetail($placeId: String!) {
    placeDetail(placeId: $placeId) {
      placeId
      label
      shortLabel
      latitude
      longitude
      city
      district
    }
  }
`;
