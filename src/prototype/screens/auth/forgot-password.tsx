// SRS #5 Forgot Password — request an OTP by email (Function 3.2.2 AF-2).
import React from 'react';
import { Text, View } from 'react-native';
import { KeyRound } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { ProtoScreen } from '../../kit/layout';
import { Button, Field } from '../../kit/primitives';
import { useGo } from '../../navigation';

export function ForgotPasswordScreen() {
  const go = useGo();
  return (
    <ProtoScreen title="Quên mật khẩu" background="bg-white">
      <View className="w-16 h-16 rounded-2xl bg-brand-50 items-center justify-center mb-5">
        <KeyRound size={30} color={colors.primary} />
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
      <Button label="Gửi mã OTP" onPress={() => go('reset-password')} />
    </ProtoScreen>
  );
}
