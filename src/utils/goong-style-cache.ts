import type { StyleSpecification } from '@maplibre/maplibre-react-native';

import { getRoutePreviewMapStyle } from '@/constants/goong-preview-style';

let cachedPreview: StyleSpecification | null = null;

export function preloadGoongMapStyle(): Promise<StyleSpecification | null> {
  const style = getRoutePreviewMapStyle();
  if (typeof style === 'object') {
    cachedPreview = style;
    return Promise.resolve(style);
  }
  return Promise.resolve(null);
}

export function preloadGoongPreviewStyle(): StyleSpecification | null {
  const style = getRoutePreviewMapStyle();
  if (typeof style === 'object') {
    cachedPreview = style;
    return style;
  }
  return null;
}

export function getCachedGoongStyle(
  variant: 'preview' | 'full' = 'preview',
): StyleSpecification | null {
  return cachedPreview;
}
