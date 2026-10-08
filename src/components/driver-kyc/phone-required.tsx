import React from 'react';
import { View, Text } from 'react-native';
import { Smartphone } from 'lucide-react-native';
import { StepFooter } from './step-footer';
import { colors } from '@/theme/colors';

/** Drivers must be reachable by phone, so SMS verification comes before the KYC wizard. */
export function PhoneRequired({ onVerify }: { onVerify: () => void }) {
  return (
    <>
      <View className="flex-1 items-center justify-center px-8">
        <View className="w-20 h-20 rounded-full bg-amber-50 items-center justify-center mb-5">
          <Smartphone size={38} color={colors.warning} />
        </View>
        <Text className="text-xl font-bold text-ink text-center">Xác thực số điện thoại trước</Text>
        <Text className="text-sm text-muted text-center mt-2 leading-5">
          Hành khách cần liên lạc được với tài xế khi đón. Vui lòng xác thực số điện thoại rồi quay
          lại để tiếp tục đăng ký.
        </Text>
      </View>
      <StepFooter primaryLabel="Xác thực ngay" onPrimary={onVerify} />
    </>
  );
}
