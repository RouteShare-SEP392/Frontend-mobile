import { Platform } from 'react-native';

/** Base URL for Metro routes on device (Goong proxy, map embed). */
export function getMetroEmbedBaseUrl(): string {
  // Android emulator: 10.0.2.2 is the host machine (works without adb reverse).
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:8081';
  }

  const graphql = process.env.EXPO_PUBLIC_GRAPHQL_ENDPOINT ?? '';
  if (graphql.includes('10.0.2.2')) {
    return 'http://10.0.2.2:8081';
  }

  try {
    const url = new URL(graphql);
    return `http://${url.hostname}:8081`;
  } catch {
    return 'http://localhost:8081';
  }
}
