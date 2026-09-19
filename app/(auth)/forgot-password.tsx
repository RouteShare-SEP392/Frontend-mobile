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
import {
  Mail,
  Lock,
  ShieldCheck,
  AlertCircle,
  ArrowLeft,
  X,
  CheckCircle2,
} from 'lucide-react-native';
import { RouteShareLogo } from '@/components/icons/routeshare-logo';
import { useForgotPassword } from '@/hooks/use-forgot-password';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const {
    step,
    setStep,
    handleBack,
    emailControl,
    emailErrors,
    otpControl,
    otpErrors,
    newPasswordControl,
    newPasswordErrors,
    submittedEmail,
    loading,
    errorMessage,
    setErrorMessage,
    successMessage,
    resendCooldown,
    onRequestReset,
    onVerifyOtp,
    onResetPassword,
    onResendOtp,
  } = useForgotPassword();

  const getHeaderTitle = () => {
    switch (step) {
      case 1:
        return 'Quên mật khẩu?';
      case 2:
        return 'Xác thực mã OTP';
      case 3:
        return 'Đặt lại mật khẩu mới';
    }
  };

  const getHeaderSubtitle = () => {
    switch (step) {
      case 1:
        return 'Nhập địa chỉ email của bạn, chúng tôi sẽ gửi mã xác thực gồm 6 chữ số.';
      case 2:
        return `Nhập mã xác thực 6 số đã được gửi tới email ${submittedEmail}.`;
      case 3:
        return 'Tạo mật khẩu mới an toàn cho tài khoản của bạn (tối thiểu 8 ký tự).';
    }
  };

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
        {/* Back Button */}
        <TouchableOpacity
          onPress={handleBack}
          className="w-10 h-10 rounded-full bg-gray-100 items-center justify-center mb-6"
        >
          <ArrowLeft size={20} color="#374151" />
        </TouchableOpacity>

        {/* Logo & Header */}
        <View className="items-center mb-8">
          <View className="mb-4 items-center justify-center">
            <RouteShareLogo size={64} />
          </View>
          <Text className="text-2xl font-bold text-gray-900 tracking-tight text-center">
            {getHeaderTitle()}
          </Text>
          <Text className="text-sm text-gray-500 mt-2 text-center">
            {getHeaderSubtitle()}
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

        {step === 1 && (
          /* Step 1: Request OTP Form */
          <>
            <View className="mb-6">
              <Text className="text-xs font-semibold text-gray-700 mb-1.5 ml-1">Email tài khoản</Text>
              <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-3 focus:border-emerald-500">
                <Mail size={18} color="#9ca3af" />
                <Controller
                  control={emailControl}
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
              {emailErrors.email && (
                <Text className="text-[11px] text-red-500 mt-1.5 ml-1">
                  {emailErrors.email.message}
                </Text>
              )}
            </View>

            <TouchableOpacity
              onPress={onRequestReset}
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
                <Text className="text-white font-bold text-base">Gửi mã xác thực</Text>
              )}
            </TouchableOpacity>
          </>
        )}

        {step === 2 && (
          /* Step 2: 6-Digit OTP Verification Screen Only */
          <>
            <View className="mb-6">
              <Text className="text-xs font-semibold text-gray-700 mb-2 ml-1 text-center">
                Nhập mã xác thực 6 chữ số
              </Text>
              <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 focus:border-emerald-500">
                <ShieldCheck size={22} color="#10b981" />
                <Controller
                  control={otpControl}
                  name="otp"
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
              {otpErrors.otp && (
                <Text className="text-[11px] text-red-500 mt-1.5 text-center">
                  {otpErrors.otp.message}
                </Text>
              )}
            </View>

            {/* Verify OTP Button */}
            <TouchableOpacity
              onPress={onVerifyOtp}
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
                <Text className="text-white font-bold text-base">Xác nhận mã OTP</Text>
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

            {/* Back to Step 1 */}
            <TouchableOpacity
              onPress={() => setStep(1)}
              className="mt-4 py-2 items-center"
            >
              <Text className="text-xs text-gray-400 font-medium">Thay đổi email nhận mã</Text>
            </TouchableOpacity>
          </>
        )}

        {step === 3 && (
          /* Step 3: Enter New Password Screen */
          <>
            {/* New Password */}
            <View className="mb-4">
              <Text className="text-xs font-semibold text-gray-700 mb-1.5 ml-1">
                Mật khẩu mới (tối thiểu 8 ký tự)
              </Text>
              <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-3 focus:border-emerald-500">
                <Lock size={18} color="#9ca3af" />
                <Controller
                  control={newPasswordControl}
                  name="newPassword"
                  render={({ field: { value, onChange } }) => (
                    <TextInput
                      value={value}
                      onChangeText={onChange}
                      placeholder="Nhập mật khẩu mới"
                      placeholderTextColor="#9ca3af"
                      secureTextEntry
                      autoCapitalize="none"
                      className="ml-2.5 flex-1 text-sm text-gray-900"
                    />
                  )}
                />
              </View>
              {newPasswordErrors.newPassword && (
                <Text className="text-[11px] text-red-500 mt-1.5 ml-1">
                  {newPasswordErrors.newPassword.message}
                </Text>
              )}
            </View>

            {/* Confirm New Password */}
            <View className="mb-6">
              <Text className="text-xs font-semibold text-gray-700 mb-1.5 ml-1">
                Xác nhận lại mật khẩu mới
              </Text>
              <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-3 focus:border-emerald-500">
                <Lock size={18} color="#9ca3af" />
                <Controller
                  control={newPasswordControl}
                  name="confirmPassword"
                  render={({ field: { value, onChange } }) => (
                    <TextInput
                      value={value}
                      onChangeText={onChange}
                      placeholder="Nhập lại mật khẩu mới"
                      placeholderTextColor="#9ca3af"
                      secureTextEntry
                      autoCapitalize="none"
                      className="ml-2.5 flex-1 text-sm text-gray-900"
                    />
                  )}
                />
              </View>
              {newPasswordErrors.confirmPassword && (
                <Text className="text-[11px] text-red-500 mt-1.5 ml-1">
                  {newPasswordErrors.confirmPassword.message}
                </Text>
              )}
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              onPress={onResetPassword}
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
                <Text className="text-white font-bold text-base">Đổi mật khẩu</Text>
              )}
            </TouchableOpacity>
          </>
        )}

        <View className="flex-row justify-center items-center mt-6">
          <Text className="text-sm text-gray-500">Đã nhớ mật khẩu? </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/sign-in')}>
            <Text className="text-sm font-bold text-emerald-600">Đăng nhập ngay</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
