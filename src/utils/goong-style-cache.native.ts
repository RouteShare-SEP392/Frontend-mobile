import type { StyleSpecification } from '@maplibre/maplibre-react-native';

import { getRoutePreviewMapStyle } from '@/constants/goong-preview-style.native';
import { getGoongStyleUrl, shouldUseGoongMetroProxy } from '@/constants/map-tiles';
import { getMetroEmbedBaseUrl } from '@/utils/metro-host';
import { rewriteGoongStyleForMetroProxy } from '@/utils/goong-url-rewrite';

let cachedPreviewStyle: StyleSpecification | null = null;
let cachedFullStyle: StyleSpecification | null = null;
let cachedLiteStyle: StyleSpecification | null = null;
let preloadFullPromise: Promise<StyleSpecification | null> | null = null;

function resolvePreviewStyle(): StyleSpecification | null {
  const style = getRoutePreviewMapStyle();
  if (typeof style === 'object') {
    cachedPreviewStyle = style;
    return style;
  }
  return null;
}

async function fetchFullStyle(): Promise<StyleSpecification | null> {
  const styleUrl = getGoongStyleUrl();
  const response = await fetch(styleUrl);
  if (!response.ok) {
    throw new Error(`Goong full style preload failed (${response.status})`);
  }
  let style = (await response.json()) as StyleSpecification;
  if (shouldUseGoongMetroProxy()) {
    style = rewriteGoongStyleForMetroProxy(
      style,
      `${getMetroEmbedBaseUrl()}/goong-proxy`,
    ) as StyleSpecification;
  }
  cachedFullStyle = {
    ...style,
    layers: style.layers.map((layer) => {
      if (layer.type !== 'line') return layer;
      const dash = layer.paint?.['line-dasharray'];
      if (!Array.isArray(dash) || dash.length >= 2) return layer;
      // Goong major-road layers contain [1], which Native rejects. Use its
      // default solid line rather than inventing a different dash pattern.
      const paint = { ...layer.paint };
      delete paint['line-dasharray'];
      return { ...layer, paint };
    }),
  };
  cachedLiteStyle = {
    ...cachedFullStyle,
    layers: cachedFullStyle.layers.filter((layer) => !isLiteDroppedLayer(layer)),
  };
  return cachedFullStyle;
}

/**
 * Preview maps only need streets and area names for orientation. Dropping POI,
 * shields, water names, small-place labels, one-way arrows and 3D buildings
 * cuts label placement and glyph downloads on every zoom.
 */
const LITE_DROPPED_LAYER_PREFIXES = [
  'poi-',
  'highway-shield',
  'highway-name-minor',
  'river-name',
  'lake-name',
  'road-oneway',
  'place-village',
  'place-neighbourhood',
];

function isLiteDroppedLayer(layer: StyleSpecification['layers'][number]): boolean {
  if (layer.type === 'fill-extrusion') return true;
  return LITE_DROPPED_LAYER_PREFIXES.some((prefix) => layer.id.startsWith(prefix));
}

/** Fetch once and share a Native-compatible Goong style across maps. */
export function preloadGoongMapStyle(): Promise<StyleSpecification | null> {
  const preview = resolvePreviewStyle();
  if (preview) return Promise.resolve(preview);

  if (cachedFullStyle) return Promise.resolve(cachedFullStyle);
  if (preloadFullPromise) return preloadFullPromise;

  preloadFullPromise = fetchFullStyle().catch((error) => {
    preloadFullPromise = null;
    console.warn('[GoongStyleCache] full style preload failed:', (error as Error).message);
    return null;
  });

  return preloadFullPromise;
}

export function preloadGoongPreviewStyle(): StyleSpecification | null {
  return resolvePreviewStyle();
}

export function getCachedGoongStyle(
  variant: 'preview' | 'full' = 'preview',
): StyleSpecification | null {
  if (variant === 'full') return cachedFullStyle;
  return cachedPreviewStyle ?? cachedLiteStyle ?? cachedFullStyle;
}
