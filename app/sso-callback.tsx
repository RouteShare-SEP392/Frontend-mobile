import React, { useEffect } from 'react';
import { View } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { LoadingState } from '@/components/ui/states';

// Complete auth session on mount
WebBrowser.maybeCompleteAuthSession();

export default function SSOCallback() {
  useEffect(() => {
    WebBrowser.maybeCompleteAuthSession();
  }, []);

  return (
    <View className="flex-1 items-center justify-center bg-surface">
      <LoadingState message="Đang hoàn tất đăng nhập..." />
    </View>
  );
}
