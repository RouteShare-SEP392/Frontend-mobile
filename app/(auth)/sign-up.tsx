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
import { Mail, Lock, AlertCircle, X, User, ShieldCheck, CheckCircle2 } from 'lucide-react-native';
import { RouteShareLogo } from '@/components/icons/routeshare-logo';
import { useSignUp } from '@/hooks/use-sign-up';

export default function SignUpScreen() {
  const router = useRouter();
  const {
    step,
    setStep,
    control,
    formErrors,
    otpControl,
    otpErrors,
    loading,
    errorMessage,
    setErrorMessage,
    successMessage,
    resendCooldown,
    submittedEmail,
    onSignUpPress,
    onVerifyOtpPress,
    onResendOtp,
  } = useSignUp();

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
        {/* Header */}
        <View className="items-center mb-8">
          <View className="mb-4 items-center justify-center">
            <RouteShareLogo size={68} />
          </View>
          <Text className="text-2xl font-bold text-gray-900 tracking-tight">
            {step === 1 ? 'Tạo tài khoản RouteShare' : 'Xác thực mã OTP'}
          </Text>
          <Text className="text-sm text-gray-500 mt-1 text-center">
            {step === 1
              ? 'Gia nhập cộng đồng chia sẻ chuyến đi văn minh'
              : `Mã xác thực 6 số đã được gửi tới email ${submittedEmail}`}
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

        {/* Success Alert */}
        {successMessage && (
          <View className="flex-row items-center bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 mb-4">
            <CheckCircle2 size={18} color="#10b981" />
            <Text className="ml-2 text-xs text-emerald-700 flex-1 leading-4">{successMessage}</Text>
          </View>
        )}

        {step === 1 ? (
          <>
            {/* Input: Full Name */}
            <View className="mb-4">
              <Text className="text-xs font-semibold text-gray-700 mb-1.5 ml-1">Họ và tên</Text>
              <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-3 focus:border-emerald-500">
                <User size={18} color="#9ca3af" />
                <Controller
                  control={control}
                  name="fullName"
                  render={({ field: { value, onChange } }) => (
                    <TextInput
                      value={value}
                      onChangeText={onChange}
                      placeholder="Nguyễn Văn A"
                      placeholderTextColor="#9ca3af"
                      autoCapitalize="words"
                      className="ml-2.5 flex-1 text-sm text-gray-900"
                    />
                  )}
                />
              </View>
              {formErrors.fullName && (
                <Text className="text-[11px] text-red-500 mt-1.5 ml-1">
                  {formErrors.fullName.message}
                </Text>
              )}
            </View>

            {/* Input: Email */}
            <View className="mb-4">
              <Text className="text-xs font-semibold text-gray-700 mb-1.5 ml-1">Email</Text>
              <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-3 focus:border-emerald-500">
                <Mail size={18} color="#9ca3af" />
                <Controller
                  control={control}
                  name="email"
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
              {formErrors.email && (
                <Text className="text-[11px] text-red-500 mt-1.5 ml-1">
                  {formErrors.email.message}
                </Text>
              )}
            </View>

            {/* Input: Password */}
            <View className="mb-4">
              <Text className="text-xs font-semibold text-gray-700 mb-1.5 ml-1">
                Mật khẩu (tối thiểu 8 ký tự)
              </Text>
              <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-3 focus:border-emerald-500">
                <Lock size={18} color="#9ca3af" />
                <Controller
                  control={control}
                  name="password"
                  render={({ field: { value, onChange } }) => (
                    <TextInput
                      value={value}
                      onChangeText={onChange}
                      placeholder="Tạo mật khẩu an toàn"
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

            {/* Input: Confirm Password */}
            <View className="mb-6">
              <Text className="text-xs font-semibold text-gray-700 mb-1.5 ml-1">
                Nhập lại mật khẩu
              </Text>
              <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-3 focus:border-emerald-500">
                <Lock size={18} color="#9ca3af" />
                <Controller
                  control={control}
                  name="confirmPassword"
                  render={({ field: { value, onChange } }) => (
                    <TextInput
                      value={value}
                      onChangeText={onChange}
                      placeholder="Xác nhận lại mật khẩu"
                      placeholderTextColor="#9ca3af"
                      secureTextEntry
                      autoCapitalize="none"
                      className="ml-2.5 flex-1 text-sm text-gray-900"
                    />
                  )}
                />
              </View>
              {formErrors.confirmPassword && (
                <Text className="text-[11px] text-red-500 mt-1.5 ml-1">
                  {formErrors.confirmPassword.message}
                </Text>
              )}
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              onPress={onSignUpPress}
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
                <Text className="text-white font-bold text-base">Tiếp tục</Text>
              )}
            </TouchableOpacity>
          </>
        ) : (
          /* Step 2: Only 6-digit OTP input box */
          <>
            <View className="mb-6">
              <Text className="text-xs font-semibold text-gray-700 mb-2 ml-1 text-center">
                Nhập mã xác thực 6 chữ số
              </Text>
              <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 focus:border-emerald-500">
                <ShieldCheck size={22} color="#10b981" />
                <Controller
                  control={otpControl}
                  name="code"
                  render={({ field: { value, onChange } }) => (
                    <TextInput
                      value={value}
                      onChangeText={onChange}
                      placeholder="123456"
                      placeholderTextColor="#9ca3af"
                      keyboardType="numeric"
                      maxLength={6}
                      autoFocus
                      className="ml-3 flex-1 text-2xl text-center text-gray-900 font-bold tracking-[10px]"
                    />
                  )}
                />
              </View>
              {otpErrors.code && (
                <Text className="text-[11px] text-red-500 mt-1.5 text-center">
                  {otpErrors.code.message}
                </Text>
              )}
            </View>

            {/* Verify Button */}
            <TouchableOpacity
              onPress={onVerifyOtpPress}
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

            {/* Resend OTP */}
            <View className="flex-row justify-center items-center mt-4">
              <Text className="text-xs text-gray-500">Chưa nhận được mã? </Text>
              <TouchableOpacity
                onPress={onResendOtp}
                disabled={resendCooldown > 0 || loading}
              >
                <Text
                  className={`text-xs font-bold ${
                    resendCooldown > 0 ? 'text-gray-400' : 'text-emerald-600'
                  }`}
                >
                  {resendCooldown > 0 ? `Gửi lại sau (${resendCooldown}s)` : 'Gửi lại mã'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Back to form */}
            <TouchableOpacity
              onPress={() => setStep(1)}
              className="mt-4 py-2 items-center"
            >
              <Text className="text-xs text-gray-400 font-medium">Quay lại chỉnh sửa thông tin</Text>
            </TouchableOpacity>
          </>
        )}

        <View className="flex-row justify-center items-center mt-6">
          <Text className="text-sm text-gray-500">Đã có tài khoản? </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/sign-in')}>
            <Text className="text-sm font-bold text-emerald-600">Đăng nhập</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
