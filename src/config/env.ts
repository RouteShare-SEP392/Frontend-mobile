import Constants from 'expo-constants';
import { Platform } from 'react-native';

const getGraphQLUri = (): string => {
  const customUri = process.env.EXPO_PUBLIC_GRAPHQL_ENDPOINT;
  if (customUri && !customUri.includes('localhost')) {
    return customUri;
  }

  // On physical mobile device with Expo Go, map localhost to host Metro IP
  if (Platform.OS !== 'web' && Constants.expoConfig?.hostUri) {
    const hostIp = Constants.expoConfig.hostUri.split(':')[0];
    return `http://${hostIp}:3000/graphql`;
  }

  return customUri || 'http://localhost:3000/graphql';
};

export const ENV = {
  CLERK_PUBLISHABLE_KEY: process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY || 'pk_test_PLACEHOLDER_KEY',
  MAPBOX_ACCESS_TOKEN: process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN || 'pk_PLACEHOLDER_MAPBOX_TOKEN',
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

if (
  !process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN ||
  process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN === 'pk_PLACEHOLDER_MAPBOX_TOKEN'
) {
  console.warn(
    '[RouteShare Config Warning]: EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN is not configured or using placeholder. Please set your key in Frontend-mobile/.env.',
  );
}
