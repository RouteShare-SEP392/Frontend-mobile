import '../global.css';
import React, { useEffect, useState } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ClerkProvider, ClerkLoaded, useAuth } from '@clerk/clerk-expo';
import { tokenCache } from '@/lib/clerk-token-cache';
import { ENV } from '@/config/env';
import { ApolloProviderWithClerk } from '@/graphql/apollo-provider-with-clerk';
import { useMutation } from '@apollo/client/react';
import { SYNC_CURRENT_USER } from '@/graphql/mutations/auth.mutations';
import { ActivityIndicator, View, Text, TouchableOpacity } from 'react-native';
import * as WebBrowser from 'expo-web-browser';

// Complete any pending auth session from WebBrowser redirect
WebBrowser.maybeCompleteAuthSession();

/**
 * Handles protected route navigation based on Clerk authentication state
 * and automatically synchronizes user profile data with PostgreSQL.
 */
function NavigationGuard() {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const [syncCurrentUser] = useMutation<any>(SYNC_CURRENT_USER);

  useEffect(() => {
    if (!isLoaded) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!isSignedIn && !inAuthGroup) {
      router.replace('/(auth)/sign-in');
    } else if (isSignedIn && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [isLoaded, isSignedIn, segments]);

  // Synchronize authenticated user with RouteShare PostgreSQL database
  useEffect(() => {
    if (isLoaded && isSignedIn) {
      let isMounted = true;
      const doSync = async () => {
        try {
          const token = await getToken();
          if (token && isMounted) {
            console.log('[RouteShare] Synchronizing user with PostgreSQL database...');
            const res = await syncCurrentUser({ variables: { token } });
            if (res?.data?.syncCurrentUser) {
              console.log(
                '[RouteShare] Successfully synced user:',
                res.data.syncCurrentUser.email,
                '(ID:',
                res.data.syncCurrentUser.id,
                ')'
              );
            }
          }
        } catch (err: any) {
          console.warn('[RouteShare Sync Warning]:', err?.message || err);
        }
      };
      doSync();
      return () => {
        isMounted = false;
      };
    }
  }, [isLoaded, isSignedIn]);

  if (!isLoaded) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#10b981" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="+not-found" options={{ title: 'Không tìm thấy' }} />
    </Stack>
  );
}

export default function RootLayout() {
  const [previewMode, setPreviewMode] = useState(false);

  const isClerkKeyConfigured = Boolean(
    ENV.CLERK_PUBLISHABLE_KEY &&
      ENV.CLERK_PUBLISHABLE_KEY.startsWith('pk_') &&
      ENV.CLERK_PUBLISHABLE_KEY !== 'pk_test_PLACEHOLDER_KEY',
  );

  // If Clerk key is not configured and user has not enabled preview mode, show friendly setup screen
  if (!isClerkKeyConfigured && !previewMode) {
    return (
      <SafeAreaProvider>
        <View className="flex-1 items-center justify-center bg-white px-6">
          <View className="w-16 h-16 rounded-2xl bg-emerald-50 items-center justify-center mb-4">
            <Text className="text-3xl">🚗</Text>
          </View>
          <Text className="text-2xl font-bold text-gray-900 text-center">
            RouteShare Mobile
          </Text>
          <Text className="text-xs text-gray-500 text-center mt-2 mb-6">
            Nền tảng chia sẻ chuyến đi & san sẻ chi phí BlaBlaCar Vietnam
          </Text>

          <View className="bg-amber-50 border border-amber-200 rounded-2xl p-4 w-full mb-6">
            <Text className="text-xs font-bold text-amber-800 mb-1">
              Chưa cấu hình Clerk Publishable Key
            </Text>
            <Text className="text-[11px] text-amber-700">
              Để kích hoạt đăng nhập thực tế, vui lòng mở file{' '}
              <Text className="font-bold">Frontend-mobile/.env</Text> và thay{' '}
              <Text className="font-mono">pk_test_PLACEHOLDER_KEY</Text> bằng key từ Clerk Dashboard của bạn.
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => setPreviewMode(true)}
            className="w-full bg-emerald-500 py-3.5 rounded-xl items-center shadow-md shadow-emerald-200 active:bg-emerald-600"
          >
            <Text className="text-white font-bold text-sm">
              Khám phá giao diện ngay (Preview Mode)
            </Text>
          </TouchableOpacity>
        </View>
        <StatusBar style="dark" />
      </SafeAreaProvider>
    );
  }

  // If in preview mode (without Clerk key), render screens directly
  if (previewMode) {
    return (
      <SafeAreaProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen name="+not-found" options={{ title: 'Không tìm thấy' }} />
        </Stack>
        <StatusBar style="dark" />
      </SafeAreaProvider>
    );
  }

  // Normal mode with Clerk Authentication
  return (
    <SafeAreaProvider>
      <ClerkProvider
        publishableKey={ENV.CLERK_PUBLISHABLE_KEY}
        tokenCache={tokenCache}
      >
        <ClerkLoaded>
          <ApolloProviderWithClerk>
            <NavigationGuard />
            <StatusBar style="dark" />
          </ApolloProviderWithClerk>
        </ClerkLoaded>
      </ClerkProvider>
    </SafeAreaProvider>
  );
}
