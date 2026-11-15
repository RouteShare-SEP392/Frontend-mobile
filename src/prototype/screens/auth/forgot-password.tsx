// SRS #5 Forgot Password — request an OTP by email (Function 3.2.2 AF-2).
import React from 'react';
import { Text, View } from 'react-native';
import { KeyRound } from '@/prototype/icon-styles/solid-icons';
import { Icon } from '@/components/ui/icon';

import { ProtoScreen } from '../../kit/layout';
import { Field } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { useGo } from '../../navigation';

export function ForgotPasswordScreen() {
  const go = useGo();
  return (
    <ProtoScreen title="Quên mật khẩu" background="bg-surface">
      <View className="w-16 h-16 rounded-2xl bg-primary-soft items-center justify-center mb-5">
        <Icon icon={KeyRound} size="xl" tone="primary" />
      </View>
      <Text className="text-base text-ink mb-6">
        Nhập email đã đăng ký. Chúng tôi sẽ gửi mã OTP để bạn đặt lại mật khẩu.
      </Text>
      <Field
        label="Email"
        placeholder="email@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <Button onPress={() => go('reset-password')}>Gửi mã OTP</Button>
    </ProtoScreen>
  );
}
