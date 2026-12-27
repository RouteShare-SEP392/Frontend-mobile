import { ChatMessageBanner } from '@/components/notifications/chat-message-banner';
import '../global.css';
import React, { useEffect, useState } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
// eslint-disable-next-line no-restricted-imports -- Root ApolloProvider setup
import { ApolloProvider } from '@apollo/client/react';
import { apolloClient } from '@/graphql/apollo-client';
import { BookingRecovery } from '@/components/booking/booking-recovery';
import { AuthProvider, useAuth } from '@/context/auth.context';
import { View, Platform } from 'react-native';
import { RouteShareLogo } from '@/components/icons/routeshare-logo';
import { LoadingState } from '@/components/ui/states';
import { canOpenWhileLocked } from '@/lib/account-lock';
import { usePushNotifications } from '@/hooks/usePushNotifications';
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
  const { isLoading, isAuthenticated, user } = useAuth();
  const [splashDone, setSplashDone] = useState(false);
  const segments = useSegments();
  const router = useRouter();
  const isLocked = isAuthenticated && user?.status === 'SUSPENDED';
  const isMapEmbed = segments[0] === 'map-embed';
  // Dev-only mock-data UI prototype (app/prototype) is browsable without signing in.
  const isPrototype = __DEV__ && segments[0] === 'prototype';

  useEffect(() => {
    const timer = setTimeout(() => setSplashDone(true), 1800);
    return () => clearTimeout(timer);
  }, []);

  const showLoading = isLoading || (!isMapEmbed && !isPrototype && !splashDone);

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

  useEffect(() => {
    if (showLoading || isMapEmbed || isPrototype) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!isAuthenticated && !inAuthGroup) {
      router.replace('/(auth)/sign-in');
    } else if (isLocked) {
      if (!canOpenWhileLocked(segments[0])) router.replace('/account-locked');
    } else if (isAuthenticated && (inAuthGroup || segments[0] === 'account-locked')) {
      router.replace('/(tabs)');
    }
  }, [showLoading, isAuthenticated, isLocked, isMapEmbed, isPrototype, segments, router]);

  if (isMapEmbed) {
    return (
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="map-embed" />
      </Stack>
    );
  }

  if (showLoading) {
    return (
      <View className="flex-1 bg-surface items-center justify-center">
        <View className="items-center">
          <RouteShareLogo size={80} />
          <LoadingState message="Đang tải RouteShare..." />
        </View>
      </View>
    );
  }

  return (
    <>
      <Stack screenOptions={{ headerShown: false, animation: 'none' }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="map-embed" options={{ animation: 'none' }} />
        <Stack.Screen name="(auth)" options={{ animation: 'fade' }} />
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        {/* Search flow opened from Home — full screen, no tab bar. */}
        <Stack.Screen name="search" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="publish" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="assistant" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="trip-search-results" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="trip-detail" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="booking-status" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="chat/[id]" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="booking/[id]" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="booking-chat" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="booking/review" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="booking/segment" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="fare-breakdown" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="notifications" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="published-trip-detail" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="trip-history" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="my-reviews" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="account-locked" options={{ gestureEnabled: false }} />
        <Stack.Screen name="support-cases" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="conduct-history" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="driver-onboarding" />
        <Stack.Screen name="driver-document" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="add-vehicle" />
        <Stack.Screen name="profile-detail" />
        <Stack.Screen name="verify-phone" />
        <Stack.Screen name="prototype" />
      </Stack>
      {isAuthenticated && !isLocked && user?.id && (
        <BookingRecovery key={user.id} owner={user.id} />
      )}
    </>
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
            <ChatMessageBanner />
          </AuthProvider>
        </ApolloProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
