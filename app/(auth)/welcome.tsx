import React from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/button';
import { RouteShareLogo } from '@/components/icons/routeshare-logo';
import { WelcomeHero } from '@/components/auth/welcome-hero';

/** First screen for signed-out users: brand moment, then sign up or log in. */
export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <View className="flex-1 bg-neutral-900">
      <StatusBar style="light" />
      <WelcomeHero />
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
        <View className="flex-1 px-6 pb-6">
          <View className="flex-1 items-center justify-center pb-44">
            <RouteShareLogo size={76} />
            <Text
              className="mt-4 text-[40px] font-extrabold tracking-tight text-on-primary"
              accessibilityRole="header"
              style={{
                textShadowColor: 'rgba(0,0,0,0.25)',
                textShadowOffset: { width: 0, height: 2 },
                textShadowRadius: 8,
              }}
            >
              RouteShare
            </Text>
          </View>

          <Text className="mb-8 text-center text-[28px] font-bold leading-9 text-on-primary">
            Đi chung đường,{'\n'}san sẻ chi phí
          </Text>
          <Button size="lg" onPress={() => router.push('/(auth)/sign-up')}>
            Đăng ký
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="mt-3"
            onPress={() => router.push('/(auth)/sign-in')}
          >
            Đăng nhập
          </Button>
        </View>
      </SafeAreaView>
    </View>
  );
}
