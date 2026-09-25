import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { ShieldAlert } from 'lucide-react-native';
import { colors } from '@/theme/colors';

interface Props {
  onPressVerify: () => void;
}

export const PhoneVerificationBanner = React.memo(function PhoneVerificationBanner({
  onPressVerify,
}: Props) {
  return (
    <View className="mx-5 mt-4 bg-amber-50 border border-amber-200 rounded-2xl p-3.5 flex-row items-center">
      <View className="w-9 h-9 rounded-full bg-amber-100 items-center justify-center mr-3">
        <ShieldAlert size={20} color={colors.warning} />
      </View>
      <View className="flex-1 mr-2">
        <Text className="text-xs font-bold text-amber-900">Chưa xác thực số điện thoại</Text>
        <Text className="text-xs text-amber-700 mt-0.5">
          Xác thực để đặt chuyến hoặc đăng chuyến xe.
        </Text>
      </View>
      <TouchableOpacity
        onPress={onPressVerify}
        className="bg-amber-500 px-3 py-2 rounded-lg active:bg-amber-600"
        accessibilityRole="button"
        accessibilityLabel="Xác thực số điện thoại"
      >
        <Text className="text-white font-bold text-xs">Xác thực</Text>
      </TouchableOpacity>
    </View>
  );
});
