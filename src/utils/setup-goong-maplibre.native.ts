import { TransformRequestManager } from '@maplibre/maplibre-react-native';

import { getMetroEmbedBaseUrl } from '@/utils/metro-host';

let configured = false;

/** Register Goong URL rewrite before any MapLibre map mounts (Android emulator DNS workaround). */
export function setupGoongMapLibre(): void {
  if (configured) return;
  configured = true;

  const proxyBase = `${getMetroEmbedBaseUrl()}/goong-proxy`;
  TransformRequestManager.addUrlTransform({
    id: 'goong-emulator-proxy',
    match: 'tiles\\.goong\\.io',
    find: 'https://tiles\\.goong\\.io',
    replace: proxyBase,
  });
}
