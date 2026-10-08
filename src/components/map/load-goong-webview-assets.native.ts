import { Asset } from 'expo-asset';
import * as FileSystem from 'expo-file-system/legacy';

let cachedAssets: { js: string; css: string; worker: string } | null = null;

/** Load bundled goong-js CSP build for WebView (Android blocks CDN + workers). */
export async function loadGoongWebViewAssets(): Promise<{
  js: string;
  css: string;
  worker: string;
}> {
  if (cachedAssets) return cachedAssets;

  const [jsAsset, cssAsset, workerAsset] = await Promise.all([
    Asset.fromModule(require('../../../assets/goong/goong-js.bundle')).downloadAsync(),
    Asset.fromModule(require('../../../assets/goong/goong-css.bundle')).downloadAsync(),
    Asset.fromModule(require('../../../assets/goong/goong-worker.bundle')).downloadAsync(),
  ]);

  const [js, css, worker] = await Promise.all([
    FileSystem.readAsStringAsync(jsAsset.localUri!),
    FileSystem.readAsStringAsync(cssAsset.localUri!),
    FileSystem.readAsStringAsync(workerAsset.localUri!),
  ]);

  cachedAssets = { js, css, worker };
  return cachedAssets;
}
