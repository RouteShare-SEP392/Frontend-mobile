import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { ShieldAlert } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';

interface Props {
  onPressVerify: () => void;
}

export const PhoneVerificationBanner = React.memo(function PhoneVerificationBanner({
  onPressVerify,
}: Props) {
  return (
    <View className="mx-5 mt-4 bg-warning-soft border border-neutral-200 rounded-2xl p-3.5 flex-row items-center">
      <View className="w-9 h-9 rounded-full bg-surface items-center justify-center mr-3">
        <Icon icon={ShieldAlert} size="md" tone="warning" />
      </View>
      <View className="flex-1 mr-2">
        <Text className="text-xs font-bold text-warning-strong">Chưa xác thực số điện thoại</Text>
        <Text className="text-xs text-warning-strong mt-0.5">
          Xác thực để đặt chuyến hoặc đăng chuyến xe.
        </Text>
      </View>
      <Pressable
        onPress={onPressVerify}
        className="bg-warning px-3 py-2 rounded-lg active:bg-warning-strong"
        accessibilityRole="button"
        accessibilityLabel="Xác thực số điện thoại"
      >
        <Text className="text-on-primary font-bold text-xs">Xác thực</Text>
      </Pressable>
    </View>
  );
});
