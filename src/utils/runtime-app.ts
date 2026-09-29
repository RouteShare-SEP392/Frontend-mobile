import Constants from 'expo-constants';

/** True when running inside the Expo Go app (quick dev — Google map fallback). */
export function isExpoGo(): boolean {
  return Constants.appOwnership === 'expo';
}

/** Map attribution line for native route preview. */
export function getNativeMapAttribution(): string {
  return isExpoGo() ? '© Google · Tuyến Goong' : '© Goong.io · Bản đồ & tuyến Goong';
}
