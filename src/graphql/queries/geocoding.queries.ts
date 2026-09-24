import { gql } from '@apollo/client';

export const SEARCH_PLACES = gql`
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

export const REVERSE_GEOCODE = gql`
  query ReverseGeocode($latitude: Float!, $longitude: Float!) {
    reverseGeocode(latitude: $latitude, longitude: $longitude) {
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
