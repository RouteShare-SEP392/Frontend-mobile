/* eslint-disable @typescript-eslint/no-require-imports -- Native SDK imports must stay behind the Expo Go guard. */
import { isExpoGo } from '@/utils/runtime-app';

import { shouldUseGoongMetroProxy } from '@/constants/map-tiles';
import { getMetroEmbedBaseUrl } from '@/utils/metro-host';

let configured = false;

/** Optional Goong URL rewrite for emulators that cannot resolve tiles.goong.io. */
export function setupGoongMapLibre(): void {
  if (isExpoGo() || configured || !shouldUseGoongMetroProxy()) return;
  // Expo Go cannot evaluate this SDK: it has no MLRNCameraModule native binary.
  const { TransformRequestManager } =
    require('@maplibre/maplibre-react-native') as typeof import('@maplibre/maplibre-react-native');

  const proxyBase = `${getMetroEmbedBaseUrl()}/goong-proxy`;
  TransformRequestManager.addUrlTransform({
    id: 'goong-emulator-proxy',
    match: 'tiles\\.goong\\.io',
    find: 'https://tiles\\.goong\\.io',
    replace: proxyBase,
  });
  configured = true;
}
