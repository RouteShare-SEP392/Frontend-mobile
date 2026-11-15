import React from 'react';
import { View, Text } from 'react-native';
import { UberTileIcon } from '@/components/ui/uber-tile-icon';
import { StepFooter } from './step-footer';

/** Drivers must be reachable by phone, so SMS verification comes before the KYC wizard. */
export function PhoneRequired({ onVerify }: { onVerify: () => void }) {
  return (
    <>
      <View className="flex-1 items-center justify-center px-8">
        <View className="mb-5">
          <UberTileIcon name="shield" size={64} />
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
