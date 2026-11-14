// SRS #4 Login — Function 3.2.2 (email/phone + password, Google, admin & suspended errors).
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { CircleAlert } from '@/prototype/icon-styles/solid-icons';
import { Icon } from '@/components/ui/icon';
import { RouteShareLogo } from '@/components/icons/routeshare-logo';
import { GoogleIcon } from '@/components/icons/google-icon';

import { ProtoScreen } from '../../kit/layout';
import { Chip, Field } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { useGo } from '../../navigation';

const ERRORS = {
  none: null,
  wrong: 'Email/Số điện thoại hoặc mật khẩu không chính xác.',
  admin: 'Tài khoản quản trị vui lòng đăng nhập trên ứng dụng web.',
  suspended: 'Tài khoản đang bị tạm khóa đến 30/11/2026. Lý do: hủy chuyến quá số lần cho phép.',
  network: 'Không kết nối được máy chủ. Vui lòng thử lại.',
} as const;

export function LoginScreen() {
  const go = useGo();
  const [errorKey, setErrorKey] = useState<keyof typeof ERRORS>('none');
  const error = ERRORS[errorKey];

  return (
    <ProtoScreen bare background="bg-surface">
      <View className="items-center mt-8 mb-8">
        <RouteShareLogo size={64} />
        <Text className="text-2xl font-bold text-ink mt-4">Chào mừng trở lại</Text>
        <Text className="text-sm text-muted mt-1">Đăng nhập để tìm hoặc chia sẻ chuyến đi</Text>
      </View>
      {error ? (
        <View className="flex-row bg-danger-soft rounded-xl p-3 mb-4">
          <Icon icon={CircleAlert} size="md" tone="danger" />
          <Text className="flex-1 text-sm text-danger-strong ml-2">{error}</Text>
        </View>
      ) : null}
      <Field
        label="Email hoặc số điện thoại"
        placeholder="email@example.com"
        autoCapitalize="none"
      />
      <Field label="Mật khẩu" placeholder="••••••••" secureTextEntry />
      <Pressable
        onPress={() => go('forgot-password')}
        className="self-end min-h-[44px] justify-center -mt-2"
      >
        <Text className="text-sm font-semibold text-primary">Quên mật khẩu?</Text>
      </Pressable>
      <Button onPress={() => go('home', 'replace')} className="mt-2">
        Đăng nhập
      </Button>
      <View className="flex-row items-center my-5">
        <View className="flex-1 h-px bg-neutral-200" />
        <Text className="text-xs text-muted mx-3">hoặc</Text>
        <View className="flex-1 h-px bg-neutral-200" />
      </View>
      <Pressable
        onPress={() => go('google-onboarding')}
        accessibilityRole="button"
        className="min-h-[48px] rounded-xl border border-neutral-200 flex-row items-center justify-center"
      >
        <GoogleIcon size={18} />
        <Text className="text-[15px] font-semibold text-ink ml-2">Tiếp tục với Google</Text>
      </Pressable>
      <View className="flex-row justify-center mt-6">
        <Text className="text-sm text-muted">Chưa có tài khoản? </Text>
        <Pressable onPress={() => go('sign-up')} accessibilityRole="link">
          <Text className="text-sm font-semibold text-primary">Đăng ký ngay</Text>
        </Pressable>
      </View>
      <Text className="text-xs text-muted mt-8 mb-2">Xem trạng thái lỗi (prototype):</Text>
      <View className="flex-row flex-wrap">
        {(Object.keys(ERRORS) as (keyof typeof ERRORS)[]).map((key) => (
          <Chip
            key={key}
            label={key}
            selected={key === errorKey}
            onPress={() => setErrorKey(key)}
          />
        ))}
      </View>
    </ProtoScreen>
  );
}
