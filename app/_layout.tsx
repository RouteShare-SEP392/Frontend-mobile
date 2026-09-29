import '../global.css';
import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ApolloProvider } from '@apollo/client/react';
import { apolloClient } from '@/graphql/apollo-client';
import { AuthProvider, useAuth } from '@/context/auth.context';
import { ActivityIndicator, View, Text, Platform } from 'react-native';
import { RouteShareLogo } from '@/components/icons/routeshare-logo';
import * as WebBrowser from 'expo-web-browser';
import { setupGoongMapLibre } from '@/utils/setup-goong-maplibre';

// Complete any pending auth session from WebBrowser redirect
WebBrowser.maybeCompleteAuthSession();
setupGoongMapLibre();

/**
 * Handles protected route navigation based on native authentication state
 */
function NavigationGuard() {
  const { isLoading, isAuthenticated } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const isMapEmbed = segments[0] === 'map-embed';

  // Set brand favicon & page title on web browsers
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.title = 'RouteShare';
      let link: HTMLLinkElement | null = document.querySelector("link[rel*='icon']");
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.type = 'image/svg+xml';
      link.href = '/favicon.svg';
    }
  }, []);

  useEffect(() => {
    if (isLoading || isMapEmbed) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!isAuthenticated && !inAuthGroup) {
      router.replace('/(auth)/sign-in');
    } else if (isAuthenticated && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [isLoading, isAuthenticated, isMapEmbed, segments, router]);

  if (isMapEmbed) {
    return (
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="map-embed" />
      </Stack>
    );
  }

  if (isLoading) {
    return (
      <View className="flex-1 bg-white items-center justify-center">
        <View className="items-center">
          <RouteShareLogo size={80} />
          <ActivityIndicator size="large" color="#10b981" className="mt-6" />
          <Text className="text-gray-400 text-xs mt-3 font-medium">Đang tải RouteShare...</Text>
        </View>
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="map-embed" options={{ animation: 'none' }} />
      <Stack.Screen name="(auth)" options={{ animation: 'fade' }} />
      <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
      <Stack.Screen name="driver-profile" />
      <Stack.Screen name="vehicles" />
      <Stack.Screen name="add-vehicle" />
      <Stack.Screen name="profile-detail" />
      <Stack.Screen name="verify-phone" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ApolloProvider client={apolloClient}>
        <AuthProvider>
          <StatusBar style="auto" />
          <NavigationGuard />
        </AuthProvider>
      </ApolloProvider>
    </SafeAreaProvider>
  );
}
