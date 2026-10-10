import Constants from 'expo-constants';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { resolveGraphQLEndpoint } from './graphql-endpoint';

export const ENV = {
  get GRAPHQL_ENDPOINT(): string {
    return resolveGraphQLEndpoint({
      platform: Platform.OS,
      isPhysicalDevice: Device.isDevice,
      customUri: process.env.EXPO_PUBLIC_GRAPHQL_ENDPOINT,
      metroHostUri: Constants.expoConfig?.hostUri,
      browserHostname: typeof window !== 'undefined' ? window.location?.hostname : undefined,
    });
  },
};
