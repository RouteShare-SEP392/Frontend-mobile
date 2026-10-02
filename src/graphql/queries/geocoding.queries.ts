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

export const PLACE_DETAIL = gql`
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

export const SEARCH_PLACES_QUERY = SEARCH_PLACES;
export const PLACE_DETAIL_QUERY = PLACE_DETAIL;
export const REVERSE_GEOCODE_QUERY = REVERSE_GEOCODE;
