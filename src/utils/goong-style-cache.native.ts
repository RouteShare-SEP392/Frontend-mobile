import type { StyleSpecification } from '@maplibre/maplibre-react-native';

import { getRoutePreviewMapStyle } from '@/constants/goong-preview-style.native';
import { getGoongStyleUrl } from '@/constants/map-tiles';

let cachedPreviewStyle: StyleSpecification | null = null;
let cachedFullStyle: StyleSpecification | null = null;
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
  cachedFullStyle = (await response.json()) as StyleSpecification;
  return cachedFullStyle;
}

/** Warm lightweight preview style (inline raster — no network on Android). */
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
  return cachedPreviewStyle ?? cachedFullStyle;
}
