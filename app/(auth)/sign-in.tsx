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
import { Mail, Lock, AlertCircle, X } from 'lucide-react-native';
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
    loading,
    errorMessage,
    setErrorMessage,
    onSignInPress,
    handleGoogleSignIn,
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

        {/* Google OAuth Button */}
        <TouchableOpacity
          onPress={handleGoogleSignIn}
          disabled={loading}
          activeOpacity={0.8}
          className="flex-row items-center justify-center border border-gray-300 rounded-xl py-3.5 px-4 mb-5 bg-white shadow-sm"
        >
          <GoogleIcon size={20} />
          <Text className="ml-3 font-semibold text-gray-700 text-sm">Tiếp tục với Google</Text>
        </TouchableOpacity>

        {/* Divider */}
        <View className="flex-row items-center mb-5">
          <View className="flex-1 h-px bg-gray-200" />
          <Text className="px-3 text-xs text-gray-400 font-medium">
            hoặc đăng nhập bằng tài khoản
          </Text>
          <View className="flex-1 h-px bg-gray-200" />
        </View>

        {/* Input: Identifier */}
        <View className="mb-4">
          <Text className="text-xs font-semibold text-gray-700 mb-1.5 ml-1">
            Email hoặc Số điện thoại
          </Text>
          <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-3 focus:border-emerald-500">
            <Mail size={18} color="#9ca3af" />
            <Controller
              control={control}
              name="identifier"
              render={({ field: { value, onChange } }) => (
                <TextInput
                  value={value}
                  onChangeText={onChange}
                  placeholder="Email hoặc số điện thoại"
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
        <View className="mb-2">
          <Text className="text-xs font-semibold text-gray-700 mb-1.5 ml-1">Mật khẩu</Text>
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

        {/* Forgot Password Link */}
        <View className="items-end mb-6">
          <TouchableOpacity onPress={() => router.push('/(auth)/forgot-password')} className="py-1">
            <Text className="text-xs font-semibold text-emerald-600">Quên mật khẩu?</Text>
          </TouchableOpacity>
        </View>

        {/* Sign In Button */}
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

        {/* Link to Sign Up */}
        <View className="flex-row justify-center items-center mt-8">
          <Text className="text-sm text-gray-500">Chưa có tài khoản? </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/sign-up')}>
            <Text className="text-sm font-bold text-emerald-600">Đăng ký ngay</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
