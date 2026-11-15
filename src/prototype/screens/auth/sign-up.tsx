// SRS #2 Sign Up — Function 3.2.1 (email + password, Passenger role by default).
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ProtoScreen } from '../../kit/layout';
import { Field } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { useGo } from '../../navigation';

export function SignUpScreen() {
  const go = useGo();
  const [showErrors, setShowErrors] = useState(false);

  return (
    <ProtoScreen title="Tạo tài khoản" background="bg-surface">
      <Text className="text-sm text-muted mb-6">
        Tài khoản mới có vai trò Hành khách. Bạn có thể đăng ký làm tài xế sau.
      </Text>
      <Field label="Họ và tên" placeholder="Nguyễn Văn A" />
      <Field
        label="Email"
        placeholder="email@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        error={showErrors ? 'Email không đúng định dạng.' : undefined}
      />
      <Field
        label="Mật khẩu"
        placeholder="Ít nhất 8 ký tự"
        secureTextEntry
        error={showErrors ? 'Mật khẩu cần ít nhất 8 ký tự.' : undefined}
      />
      <Field label="Xác nhận mật khẩu" placeholder="Nhập lại mật khẩu" secureTextEntry />
      <Button onPress={() => go('otp')} className="mt-2">
        Tiếp tục
      </Button>
      <Button variant="outline" className="mt-3" onPress={() => setShowErrors(!showErrors)}>
        Xem trạng thái lỗi
      </Button>
      <View className="flex-row justify-center mt-6">
        <Text className="text-sm text-muted">Đã có tài khoản? </Text>
        <Pressable onPress={() => go('login')} accessibilityRole="link">
          <Text className="text-sm font-semibold text-primary">Đăng nhập</Text>
        </Pressable>
      </View>
    </ProtoScreen>
  );
}
