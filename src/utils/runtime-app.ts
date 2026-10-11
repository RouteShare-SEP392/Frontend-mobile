import Constants from 'expo-constants';

/** Detect Expo Go before loading SDKs requiring a custom native binary. */
export function isExpoGo(): boolean {
  const environment = Constants.executionEnvironment;
  return environment ? environment === 'storeClient' : Constants.appOwnership === 'expo';
}

/** Map attribution line for native route preview. */
export function getNativeMapAttribution(): string {
  return isExpoGo() ? '© Google · Tuyến Goong' : '© Goong.io · Bản đồ & tuyến Goong';
}
