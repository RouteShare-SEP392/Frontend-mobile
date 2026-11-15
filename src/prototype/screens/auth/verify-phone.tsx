// B2 Verify Phone — required before booking or publishing (3.2.15 AF-2).
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Smartphone } from '@/prototype/icon-styles/solid-icons';
import { Icon } from '@/components/ui/icon';

import { ProtoScreen } from '../../kit/layout';
import { Field } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { useGo } from '../../navigation';

export function VerifyPhoneScreen() {
  const go = useGo();
  const [sent, setSent] = useState(false);
  return (
    <ProtoScreen title="Xác minh số điện thoại" background="bg-surface">
      <View className="w-16 h-16 rounded-2xl bg-primary-soft items-center justify-center mb-5">
        <Icon icon={Smartphone} size="xl" tone="primary" />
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
        <Button onPress={() => go('booking-confirmation')}>Xác minh & quay lại</Button>
      ) : (
        <Button onPress={() => setSent(true)}>Gửi mã</Button>
      )}
    </ProtoScreen>
  );
}
