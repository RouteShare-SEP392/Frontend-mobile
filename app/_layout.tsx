import '../global.css';
import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ApolloProvider } from '@apollo/client/react';
import { apolloClient } from '@/graphql/apollo-client';
import { AuthProvider, useAuth } from '@/context/auth.context';
import { ActivityIndicator, View, Text, Platform } from 'react-native';
import { RouteShareLogo } from '@/components/icons/routeshare-logo';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { useEmergencyContactsStore } from '@/stores/use-emergency-contacts-store';
import { useMockTripCancellationsStore } from '@/stores/use-mock-trip-cancellations-store';
import { useRecurringTripsStore } from '@/stores/use-recurring-trips-store';
import * as WebBrowser from 'expo-web-browser';
import { preloadGoongMapStyle } from '@/utils/goong-style-cache';
import { setupGoongMapLibre } from '@/utils/setup-goong-maplibre';

// Complete any pending auth session from WebBrowser redirect
WebBrowser.maybeCompleteAuthSession();
setupGoongMapLibre();
if (Platform.OS === 'android') {
  void preloadGoongMapStyle();
}

/**
 * Handles protected route navigation based on native authentication state
 */
function NavigationGuard() {
  const { isLoading, isAuthenticated } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const isMapEmbed = segments[0] === 'map-embed';

  // Kích hoạt lắng nghe & đăng ký Push Notifications tự động
  usePushNotifications();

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

  // These stores are in memory only; do not leave them for the next account on this device.
  useEffect(() => {
    if (isLoading || isAuthenticated) return;
    useEmergencyContactsStore.getState().resetContacts();
    useRecurringTripsStore.getState().resetSeries();
    useMockTripCancellationsStore.getState().resetCancellations();
  }, [isLoading, isAuthenticated]);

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
          <ActivityIndicator size="large" color="#1F5C45" className="mt-6" />
          <Text className="text-muted text-xs mt-3 font-medium">Đang tải RouteShare...</Text>
        </View>
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false, animation: 'none' }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="map-embed" options={{ animation: 'none' }} />
      <Stack.Screen name="(auth)" options={{ animation: 'fade' }} />
      <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
      {/* Search flow opened from Home — full screen, no tab bar. */}
      <Stack.Screen name="search" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="trip-search-results" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="trip-detail" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="booking-status" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="chat/[id]" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="booking/[id]" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="booking/review" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="fare-breakdown" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="notifications" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="published-trip-detail" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="trip-history" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="driver-profile" />
      <Stack.Screen name="driver-onboarding" />
      <Stack.Screen name="vehicles" />
      <Stack.Screen name="emergency-contacts" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="recurring-trips" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="add-vehicle" />
      <Stack.Screen name="profile-detail" />
      <Stack.Screen name="verify-phone" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ApolloProvider client={apolloClient}>
          <AuthProvider>
            <StatusBar style="auto" />
            <NavigationGuard />
          </AuthProvider>
        </ApolloProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
