import { LogManager, TransformRequestManager } from '@maplibre/maplibre-react-native';

import { shouldUseGoongMetroProxy } from '@/constants/map-tiles';
import { getMetroEmbedBaseUrl } from '@/utils/metro-host';
import { mapPerfMark } from '@/utils/map-perf-log';

let configured = false;

const TRANSIENT_RESOURCE = /Failed to load (tile|glyph range|sprite|source)/;
const TRANSIENT_CAUSE = /timeout|timed out|HTTP status code 50[234]|Unable to resolve host/i;

/**
 * MapLibre retries tiles/glyphs/sprites on its own after network timeouts, so
 * these are not app errors. Keep them out of LogBox and record a count in the
 * perf log instead (no tile coordinates, which would reveal the viewed area).
 * Style-level failures still reach the map's Vietnamese error overlay.
 */
function isTransientNetworkLog(message: string): boolean {
  return TRANSIENT_RESOURCE.test(message) && TRANSIENT_CAUSE.test(message);
}

/** Configure MapLibre logging and the optional emulator Metro proxy. */
export function setupGoongMapLibre(): void {
  if (configured) return;
  configured = true;

  LogManager.onLog(({ level, message }) => {
    if (level !== 'error' || !isTransientNetworkLog(message)) return false;
    const kind = message.match(TRANSIENT_RESOURCE)?.[1] ?? 'unknown';
    mapPerfMark('goongMap:transient-load-error', { kind });
    return true;
  });

  if (!shouldUseGoongMetroProxy()) return;

  const proxyBase = `${getMetroEmbedBaseUrl()}/goong-proxy`;
  TransformRequestManager.addUrlTransform({
    id: 'goong-emulator-proxy-https',
    match: 'tiles\\.goong\\.io',
    find: 'https://tiles\\.goong\\.io',
    replace: proxyBase,
  });
  TransformRequestManager.addUrlTransform({
    id: 'goong-emulator-proxy-http',
    match: 'tiles\\.goong\\.io',
    find: 'http://tiles\\.goong\\.io',
    replace: proxyBase,
  });
  LogManager.setLogLevel('warn');
}
