import type { StyleSpecification } from '@maplibre/maplibre-react-native';
import { getGoongStyleUrl } from '@/constants/map-tiles.native';
/** Both preview and picker use Goong; never silently use a legacy Mapbox token. */
export function getRoutePreviewMapStyle(): StyleSpecification | string {
  return getGoongStyleUrl();
}
