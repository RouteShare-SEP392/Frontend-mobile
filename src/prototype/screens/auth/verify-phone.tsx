// B2 Verify Phone — required before booking or publishing (3.2.15 AF-2).
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Smartphone } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { ProtoScreen } from '../../kit/layout';
import { Button, Field } from '../../kit/primitives';
import { useGo } from '../../navigation';

export function VerifyPhoneScreen() {
  const go = useGo();
  const [sent, setSent] = useState(false);
  return (
    <ProtoScreen title="Xác minh số điện thoại" background="bg-white">
      <View className="w-16 h-16 rounded-2xl bg-brand-50 items-center justify-center mb-5">
        <Smartphone size={30} color={colors.primary} />
      </View>
      <Text className="text-base text-ink mb-6">
        Bạn cần xác minh số điện thoại trước khi đặt chỗ hoặc đăng chuyến để tài xế và hành khách
        liên hệ được với nhau.
      </Text>
      <Field label="Số điện thoại" placeholder="09xx xxx xxx" keyboardType="phone-pad" />
      {sent ? (
        <Field
          label="Mã OTP (SMS)"
          placeholder="6 chữ số"
          keyboardType="number-pad"
          maxLength={6}
        />
      ) : null}
      {sent ? (
        <Button label="Xác minh & quay lại" onPress={() => go('booking-confirmation')} />
      ) : (
        <Button label="Gửi mã" onPress={() => setSent(true)} />
      )}
    </ProtoScreen>
  );
}
