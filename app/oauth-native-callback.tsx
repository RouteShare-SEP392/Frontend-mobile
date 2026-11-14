import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { LoadingState } from '@/components/ui/states';

// Complete auth session on mount
WebBrowser.maybeCompleteAuthSession();

export default function OAuthNativeCallback() {
  useEffect(() => {
    WebBrowser.maybeCompleteAuthSession();
  }, []);

  return (
    <View className="flex-1 items-center justify-center bg-surface">
      <LoadingState />
      <Text className="text-xs text-muted mt-3 font-medium">Đang hoàn tất đăng nhập...</Text>
    </View>
  );
}
