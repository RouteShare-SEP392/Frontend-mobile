/**
 * Re-export queries from unified geocoding and routing queries
 * Prevents AST duplication and Apollo Client cache fragmentation.
 */
export {
  SEARCH_PLACES,
  SEARCH_PLACES_QUERY,
  PLACE_DETAIL,
  PLACE_DETAIL_QUERY,
  REVERSE_GEOCODE,
  REVERSE_GEOCODE_QUERY,
} from './geocoding.queries';

export { COMPUTE_ROUTE, COMPUTE_ROUTE_QUERY, PREVIEW_ROUTE_QUERY } from './routing.queries';
