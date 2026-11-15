// SRS #6 Reset Password — OTP + new password, then back to Login.
import React from 'react';
import { Text } from 'react-native';
import { ProtoScreen } from '../../kit/layout';
import { Field } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { useGo } from '../../navigation';

export function ResetPasswordScreen() {
  const go = useGo();
  return (
    <ProtoScreen title="Đặt lại mật khẩu" background="bg-surface">
      <Text className="text-sm text-muted mb-6">Mã OTP đã được gửi tới tam.tc@example.com.</Text>
      <Field label="Mã OTP" placeholder="6 chữ số" keyboardType="number-pad" maxLength={6} />
      <Field label="Mật khẩu mới" placeholder="Ít nhất 8 ký tự" secureTextEntry />
      <Field label="Xác nhận mật khẩu mới" placeholder="Nhập lại mật khẩu" secureTextEntry />
      <Button onPress={() => go('login', 'replace')}>Đặt lại mật khẩu</Button>
    </ProtoScreen>
  );
}
