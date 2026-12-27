import React from 'react';
import { Redirect } from 'expo-router';
import { View } from 'react-native';
import { LoadingState } from '@/components/ui/states';
import { useAuth } from '@/context/auth.context';

export default function Index() {
  const { isLoading, isAuthenticated, user } = useAuth();

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-surface">
        <LoadingState message="Đang tải RouteShare..." />
      </View>
    );
  }

  if (isAuthenticated) {
    return <Redirect href={user?.status === 'SUSPENDED' ? '/account-locked' : '/(tabs)'} />;
  }

  return <Redirect href="/(auth)/sign-in" />;
}
