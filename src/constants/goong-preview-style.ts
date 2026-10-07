import type { StyleSpecification } from '@maplibre/maplibre-react-native';

import { getGoongStyleUrl } from '@/constants/map-tiles';

export function getRoutePreviewMapStyle(): StyleSpecification | string {
  return getGoongStyleUrl();
}
