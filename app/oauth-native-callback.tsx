import React, { useEffect } from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import * as WebBrowser from 'expo-web-browser';

// Complete auth session on mount
WebBrowser.maybeCompleteAuthSession();

export default function OAuthNativeCallback() {
  useEffect(() => {
    WebBrowser.maybeCompleteAuthSession();
  }, []);

  return (
    <View className="flex-1 items-center justify-center bg-white">
      <ActivityIndicator size="large" color="#1F5C45" />
      <Text className="text-xs text-muted mt-3 font-medium">Đang hoàn tất đăng nhập...</Text>
    </View>
  );
}
