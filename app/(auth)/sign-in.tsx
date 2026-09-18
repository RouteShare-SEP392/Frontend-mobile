import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Controller } from 'react-hook-form';
import { useRouter } from 'expo-router';
import { Mail, Lock, AlertCircle, ShieldCheck, X } from 'lucide-react-native';
import { GoogleIcon } from '@/components/icons/google-icon';
import { RouteShareLogo } from '@/components/icons/routeshare-logo';
import { useWarmUpBrowser } from '@/hooks/use-warm-up-browser';
import { useSignIn } from '@/hooks/use-sign-in';

export default function SignInScreen() {
  useWarmUpBrowser();
  const router = useRouter();
  const {
    control,
    formErrors,
    secondFactorControl,
    secondFactorErrors,
    pending2FA,
    setPending2FA,
    loading,
    errorMessage,
    setErrorMessage,
    onSignInPress,
    onVerify2FAPress,
    onGoogleSignInPress,
  } = useSignIn();

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-white"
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
          <Text className="text-2xl font-bold text-gray-900 tracking-tight">RouteShare</Text>
          <Text className="text-sm text-gray-500 mt-1 text-center">
            Chia sẻ chuyến đi • San sẻ chi phí • Gắn kết cộng đồng
          </Text>
        </View>

        {/* Error Alert */}
        {errorMessage && (
          <View className="flex-row items-center justify-between bg-red-50 border border-red-200 rounded-xl p-3.5 mb-4">
            <View className="flex-row items-center flex-1 mr-2">
              <AlertCircle size={18} color="#ef4444" />
              <Text className="ml-2 text-xs text-red-600 flex-1 leading-4">{errorMessage}</Text>
            </View>
            <TouchableOpacity onPress={() => setErrorMessage(null)} hitSlop={8}>
              <X size={16} color="#ef4444" />
            </TouchableOpacity>
          </View>
        )}

        {!pending2FA ? (
          <>
            {/* Google OAuth Button */}
            <TouchableOpacity
              onPress={onGoogleSignInPress}
              disabled={loading}
              className="flex-row items-center justify-center bg-white border border-gray-300 rounded-xl py-3.5 px-4 mb-5 shadow-sm active:bg-gray-50"
            >
              <View className="mr-2.5">
                <GoogleIcon size={18} />
              </View>
              <Text className="font-semibold text-gray-800 text-sm">Tiếp tục với Google</Text>
            </TouchableOpacity>

            <View className="flex-row items-center my-4">
              <View className="flex-1 h-[1px] bg-gray-200" />
              <Text className="mx-3 text-xs text-gray-400 font-medium uppercase">
                hoặc đăng nhập bằng tài khoản
              </Text>
              <View className="flex-1 h-[1px] bg-gray-200" />
            </View>

            {/* Input: Email or Phone */}
            <View className="mb-4">
              <Text className="text-xs font-semibold text-gray-700 mb-1.5 ml-1">Email</Text>
              <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-3 focus:border-emerald-500">
                <Mail size={18} color="#9ca3af" />
                <Controller
                  control={control}
                  name="identifier"
                  render={({ field: { value, onChange } }) => (
                    <TextInput
                      value={value}
                      onChangeText={onChange}
                      placeholder="routeshare@gmail.com"
                      placeholderTextColor="#9ca3af"
                      autoCapitalize="none"
                      keyboardType="email-address"
                      className="ml-2.5 flex-1 text-sm text-gray-900"
                    />
                  )}
                />
              </View>
              {formErrors.identifier && (
                <Text className="text-[11px] text-red-500 mt-1.5 ml-1">
                  {formErrors.identifier.message}
                </Text>
              )}
            </View>

            {/* Input: Password */}
            <View className="mb-6">
              <View className="flex-row justify-between items-center mb-1.5 ml-1">
                <Text className="text-xs font-semibold text-gray-700">Mật khẩu</Text>
                <TouchableOpacity onPress={() => router.push('/(auth)/forgot-password')}>
                  <Text className="text-xs font-semibold text-emerald-600">Quên mật khẩu?</Text>
                </TouchableOpacity>
              </View>
              <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-3 focus:border-emerald-500">
                <Lock size={18} color="#9ca3af" />
                <Controller
                  control={control}
                  name="password"
                  render={({ field: { value, onChange } }) => (
                    <TextInput
                      value={value}
                      onChangeText={onChange}
                      placeholder="Nhập mật khẩu"
                      placeholderTextColor="#9ca3af"
                      secureTextEntry
                      autoCapitalize="none"
                      className="ml-2.5 flex-1 text-sm text-gray-900"
                    />
                  )}
                />
              </View>
              {formErrors.password && (
                <Text className="text-[11px] text-red-500 mt-1.5 ml-1">
                  {formErrors.password.message}
                </Text>
              )}
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              onPress={onSignInPress}
              disabled={loading}
              className={`rounded-xl py-3.5 items-center justify-center shadow-md ${
                loading
                  ? 'bg-emerald-300 shadow-none'
                  : 'bg-emerald-500 shadow-emerald-200 active:bg-emerald-600'
              }`}
            >
              {loading ? (
                <ActivityIndicator color="#ffffff" size="small" />
              ) : (
                <Text className="text-white font-bold text-base">Đăng nhập</Text>
              )}
            </TouchableOpacity>

            {/* Footer Link */}
            <View className="flex-row justify-center items-center mt-6">
              <Text className="text-sm text-gray-500">Chưa có tài khoản? </Text>
              <TouchableOpacity onPress={() => router.push('/(auth)/sign-up')}>
                <Text className="text-sm font-bold text-emerald-600">Đăng ký ngay</Text>
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <>
            {/* Input: 2FA Verification Code */}
            <View className="mb-6">
              <Text className="text-xs font-semibold text-gray-700 mb-1.5 ml-1">
                Mã xác thực bảo mật (OTP)
              </Text>
              <Text className="text-[11px] text-gray-400 mb-2 ml-1">
                Vui lòng nhập mã 6 số gửi đến Email của bạn để hoàn tất đăng nhập.
              </Text>
              <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-3 focus:border-emerald-500">
                <ShieldCheck size={18} color="#9ca3af" />
                <Controller
                  control={secondFactorControl}
                  name="code"
                  render={({ field: { value, onChange } }) => (
                    <TextInput
                      value={value}
                      onChangeText={onChange}
                      placeholder="Nhập 6 số xác thực"
                      placeholderTextColor="#9ca3af"
                      keyboardType="numeric"
                      className="ml-2.5 flex-1 text-sm text-gray-900 tracking-widest font-semibold"
                    />
                  )}
                />
              </View>
              {secondFactorErrors.code && (
                <Text className="text-[11px] text-red-500 mt-1.5 ml-1">
                  {secondFactorErrors.code.message}
                </Text>
              )}
            </View>

            {/* Verify 2FA Button */}
            <TouchableOpacity
              onPress={onVerify2FAPress}
              disabled={loading}
              className={`rounded-xl py-3.5 items-center justify-center shadow-md ${
                loading
                  ? 'bg-emerald-300 shadow-none'
                  : 'bg-emerald-500 shadow-emerald-200 active:bg-emerald-600'
              }`}
            >
              {loading ? (
                <ActivityIndicator color="#ffffff" size="small" />
              ) : (
                <Text className="text-white font-bold text-base">Xác nhận & Hoàn tất</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setPending2FA(false)}
              className="mt-4 py-2 items-center"
            >
              <Text className="text-xs text-gray-500 font-medium">Quay lại màn hình đăng nhập</Text>
            </TouchableOpacity>
          </>
        )}

        {/* Required for Clerk Turnstile CAPTCHA on Web */}
        <View nativeID="clerk-captcha" />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
