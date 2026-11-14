import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Controller } from 'react-hook-form';
import { useRouter } from 'expo-router';
import { X } from 'lucide-react-native';
import { Mail, CircleAlert } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';
import { Button } from '@/components/ui/button';
import { GoogleIcon } from '@/components/icons/google-icon';
import { RouteShareLogo } from '@/components/icons/routeshare-logo';
import { PasswordInput } from '@/components/ui/password-input';
import { useWarmUpBrowser } from '@/hooks/use-warm-up-browser';
import { useSignIn } from '@/hooks/use-sign-in';
import { colors } from '@/theme/colors';

export default function SignInScreen() {
  useWarmUpBrowser();
  const router = useRouter();

  const {
    control,
    formErrors,
    loading,
    errorMessage,
    setErrorMessage,
    onSignInPress,
    handleGoogleSignIn,
  } = useSignIn();

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-surface"
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
        keyboardShouldPersistTaps="handled"
        className="px-6 py-12"
      >
        {/* Brand Header */}
        <View className="items-center mb-8">
          <View className="mb-4 items-center justify-center">
            <RouteShareLogo size={68} />
          </View>
          <Text className="text-2xl font-bold text-ink tracking-tight">RouteShare</Text>
          <Text className="text-sm text-muted mt-1 text-center">
            Chia sẻ chuyến đi • San sẻ chi phí • Gắn kết cộng đồng
          </Text>
        </View>

        {/* Error Alert */}
        {errorMessage && (
          <View className="flex-row items-center justify-between bg-danger-soft border border-danger rounded-xl p-3.5 mb-4">
            <View className="flex-row items-center flex-1 mr-2">
              <Icon icon={CircleAlert} size="md" tone="danger" />
              <Text className="ml-2 text-xs text-danger flex-1 leading-4">{errorMessage}</Text>
            </View>
            <TouchableOpacity onPress={() => setErrorMessage(null)} hitSlop={8}>
              <Icon icon={X} size="sm" tone="danger" />
            </TouchableOpacity>
          </View>
        )}

        {/* Google OAuth Button */}
        <TouchableOpacity
          onPress={handleGoogleSignIn}
          disabled={loading}
          activeOpacity={0.8}
          className="flex-row items-center justify-center border border-border rounded-xl py-3.5 px-4 mb-5 bg-surface shadow-sm"
        >
          <GoogleIcon size={20} />
          <Text className="ml-3 font-semibold text-ink text-sm">Tiếp tục với Google</Text>
        </TouchableOpacity>

        {/* Divider */}
        <View className="flex-row items-center mb-5">
          <View className="flex-1 h-px bg-border" />
          <Text className="px-3 text-xs text-muted font-medium">hoặc đăng nhập bằng tài khoản</Text>
          <View className="flex-1 h-px bg-border" />
        </View>

        {/* Input: Identifier */}
        <View className="mb-4">
          <Text className="text-xs font-semibold text-ink mb-1.5 ml-1">
            Email hoặc Số điện thoại
          </Text>
          <View
            className={`flex-row items-center bg-surface border rounded-xl px-3.5 min-h-[48px] ${
              formErrors.identifier ? 'border-danger' : 'border-border focus:border-primary'
            }`}
          >
            <Icon icon={Mail} size="sm" tone="subtle" />
            <Controller
              control={control}
              name="identifier"
              render={({ field: { value, onChange } }) => (
                <TextInput
                  value={value}
                  onChangeText={onChange}
                  placeholder="Email hoặc số điện thoại"
                  placeholderTextColor={colors.textSubtle}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  className="ml-2.5 flex-1 text-[15px] text-ink"
                />
              )}
            />
          </View>
          {formErrors.identifier && (
            <Text className="text-[11px] text-danger mt-1.5 ml-1">
              {formErrors.identifier.message}
            </Text>
          )}
        </View>

        {/* Input: Password */}
        <View className="mb-2">
          <Text className="text-xs font-semibold text-ink mb-1.5 ml-1">Mật khẩu</Text>
          <Controller
            control={control}
            name="password"
            render={({ field: { value, onChange } }) => (
              <PasswordInput
                value={value}
                onChangeText={onChange}
                placeholder="Nhập mật khẩu"
                hasError={!!formErrors.password}
              />
            )}
          />
          {formErrors.password && (
            <Text className="text-[11px] text-danger mt-1.5 ml-1">
              {formErrors.password.message}
            </Text>
          )}
        </View>

        {/* Forgot Password Link */}
        <View className="items-end mb-6">
          <TouchableOpacity onPress={() => router.push('/(auth)/forgot-password')} className="py-1">
            <Text className="text-xs font-semibold text-primary">Quên mật khẩu?</Text>
          </TouchableOpacity>
        </View>

        {/* Sign In Button */}
        <Button onPress={onSignInPress} loading={loading} size="lg">
          Đăng nhập
        </Button>

        {/* Link to Sign Up */}
        <View className="flex-row justify-center items-center mt-8">
          <Text className="text-sm text-muted">Chưa có tài khoản? </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/sign-up')}>
            <Text className="text-sm font-bold text-primary">Đăng ký ngay</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
