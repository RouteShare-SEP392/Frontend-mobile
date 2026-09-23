import Constants from 'expo-constants';
import { Platform } from 'react-native';

const getGraphQLUri = (): string => {
  const customUri = process.env.EXPO_PUBLIC_GRAPHQL_ENDPOINT;

  if (Platform.OS === 'web') {
    // Dev web on same machine — backend always on localhost (Windows Firewall blocks LAN:3000)
    if (__DEV__) {
      return 'http://localhost:3000/graphql';
    }
    if (typeof window !== 'undefined') {
      const host = window.location.hostname;
      return `http://${host}:3000/graphql`;
    }
  }

  if (customUri && !customUri.includes('localhost')) {
    return customUri;
  }

  // On physical mobile device with Expo Go, map localhost to host Metro IP
  if (Constants.expoConfig?.hostUri) {
    const hostIp = Constants.expoConfig.hostUri.split(':')[0];
    return `http://${hostIp}:3000/graphql`;
  }

  return customUri || 'http://localhost:3000/graphql';
};

export const ENV = {
  CLERK_PUBLISHABLE_KEY: process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY || 'pk_test_PLACEHOLDER_KEY',
  get GRAPHQL_ENDPOINT(): string {
    return getGraphQLUri();
  },
};

if (
  !process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY ||
  process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY === 'pk_test_PLACEHOLDER_KEY'
) {
  console.warn(
    '[RouteShare Config Warning]: EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY is not configured or using placeholder. Please set your key in Frontend-mobile/.env.',
  );
}

if (!process.env.EXPO_PUBLIC_MAPBOX_TOKEN) {
  console.warn(
    '[RouteShare Config Warning]: EXPO_PUBLIC_MAPBOX_TOKEN is not configured. Maps will not load tiles. Please set it in Frontend-mobile/.env.',
  );
}
