import { TransformRequestManager } from '@maplibre/maplibre-react-native';

import { shouldUseGoongMetroProxy } from '@/constants/map-tiles';
import { getMetroEmbedBaseUrl } from '@/utils/metro-host';

let configured = false;

/** Optional Goong URL rewrite for emulators that cannot resolve tiles.goong.io. */
export function setupGoongMapLibre(): void {
  if (configured) return;
  configured = true;

  if (!shouldUseGoongMetroProxy()) return;

  const proxyBase = `${getMetroEmbedBaseUrl()}/goong-proxy`;
  TransformRequestManager.addUrlTransform({
    id: 'goong-emulator-proxy',
    match: 'tiles\\.goong\\.io',
    find: 'https://tiles\\.goong\\.io',
    replace: proxyBase,
  });
}
