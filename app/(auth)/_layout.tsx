import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#ffffff' },
      }}
    >
      <Stack.Screen name="sign-in" options={{ title: 'Đăng nhập' }} />
      <Stack.Screen name="sign-up" options={{ title: 'Đăng ký' }} />
      <Stack.Screen name="forgot-password" options={{ title: 'Quên mật khẩu' }} />
      <Stack.Screen name="verify-otp" options={{ title: 'Xác thực OTP' }} />
    </Stack>
  );
}
