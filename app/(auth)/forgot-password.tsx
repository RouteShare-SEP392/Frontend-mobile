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
import { GoogleIcon } from '@/components/icons/google-icon';
import { useForgotPassword } from '@/hooks/use-forgot-password';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const {
    step,
    setStep,
    emailControl,
    emailErrors,
    submittedEmail,
    otpControl,
    otpErrors,
    onResendOtp,
    newPasswordControl,
    newPasswordErrors,
    loading,
    errorMessage,
    setErrorMessage,
    successMessage,
    setSuccessMessage,
    isGoogleAccount,
    onRequestReset,
    onVerifyOtp,
    onSetNewPassword,
    onGoogleSignInPress,
  } = useForgotPassword();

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
          onPress={() => {
            if (step === 3) setStep(2);
            else if (step === 2) setStep(1);
            else router.replace('/(auth)/sign-in');
          }}
          className="flex-row items-center mb-6 self-start"
        >
          <ArrowLeft size={20} color="#10b981" />
          <Text className="text-sm font-semibold text-emerald-600 ml-1.5">
            {step === 1 ? 'Quay lại Đăng nhập' : 'Quay lại bước trước'}
          </Text>
        </TouchableOpacity>

        {/* Step Indicator */}
        <View className="flex-row items-center justify-center mb-6 space-x-2">
          <View
            className={`w-8 h-8 rounded-full items-center justify-center ${
              step >= 1 ? 'bg-emerald-500' : 'bg-gray-200'
            }`}
          >
            <Text className="text-xs font-bold text-white">1</Text>
          </View>
          <View className={`h-1 w-10 ${step >= 2 ? 'bg-emerald-500' : 'bg-gray-200'}`} />
          <View
            className={`w-8 h-8 rounded-full items-center justify-center ${
              step >= 2 ? 'bg-emerald-500' : 'bg-gray-200'
            }`}
          >
            <Text className="text-xs font-bold text-white">2</Text>
          </View>
          <View className={`h-1 w-10 ${step >= 3 ? 'bg-emerald-500' : 'bg-gray-200'}`} />
          <View
            className={`w-8 h-8 rounded-full items-center justify-center ${
              step === 3 ? 'bg-emerald-500' : 'bg-gray-200'
            }`}
          >
            <Text className="text-xs font-bold text-white">3</Text>
          </View>
        </View>

        {/* Brand Header */}
        <View className="items-center mb-8">
          <View className="w-16 h-16 rounded-2xl bg-emerald-500 items-center justify-center mb-4 shadow-lg shadow-emerald-200">
            {step === 1 && <Mail size={32} color="#ffffff" strokeWidth={2.2} />}
            {step === 2 && <ShieldCheck size={32} color="#ffffff" strokeWidth={2.2} />}
            {step === 3 && <Lock size={32} color="#ffffff" strokeWidth={2.2} />}
          </View>
          <Text className="text-2xl font-bold text-gray-900 tracking-tight">
            {step === 1 && 'Quên mật khẩu'}
            {step === 2 && 'Xác thực mã OTP'}
            {step === 3 && 'Đặt mật khẩu mới'}
          </Text>
          <Text className="text-sm text-gray-500 mt-1 text-center max-w-[300px]">
            {step === 1 && 'Nhập địa chỉ email của bạn để nhận mã xác thực OTP'}
            {step === 2 &&
              `Mã xác thực 6 số đã gửi tới ${submittedEmail}. Vui lòng nhập mã để tiếp tục.`}
            {step === 3 && 'Mã OTP chính xác! Hãy nhập mật khẩu mới để hoàn tất.'}
          </Text>
        </View>

        {/* Success Alert */}
        {successMessage && (
          <View className="flex-row items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 mb-5">
            <View className="flex-row items-center flex-1 mr-2">
              <CheckCircle2 size={18} color="#10b981" />
              <Text className="ml-2 text-xs text-emerald-700 flex-1 leading-4">
                {successMessage}
              </Text>
            </View>
            <TouchableOpacity onPress={() => setSuccessMessage(null)} hitSlop={8}>
              <X size={16} color="#10b981" />
            </TouchableOpacity>
          </View>
        )}

        {/* Error Alert */}
        {errorMessage && (
          <View className="flex-row items-center justify-between bg-red-50 border border-red-200 rounded-xl p-3.5 mb-5">
            <View className="flex-row items-center flex-1 mr-2">
              <AlertCircle size={18} color="#ef4444" />
              <Text className="ml-2 text-xs text-red-600 flex-1 leading-4">{errorMessage}</Text>
            </View>
            <TouchableOpacity onPress={() => setErrorMessage(null)} hitSlop={8}>
              <X size={16} color="#ef4444" />
            </TouchableOpacity>
          </View>
        )}

        {/* Google OAuth fallback button if Google account detected */}
        {isGoogleAccount && (
          <View className="mb-6">
            <TouchableOpacity
              onPress={onGoogleSignInPress}
              disabled={loading}
              className="flex-row items-center justify-center bg-white border border-gray-300 rounded-xl py-3.5 px-4 shadow-sm active:bg-gray-50"
            >
              <View className="mr-2.5">
                <GoogleIcon size={18} />
              </View>
              <Text className="font-semibold text-gray-800 text-sm">
                Tiếp tục với Google (Đăng nhập ngay)
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* STEP 1: Enter Email */}
        {step === 1 && (
          <>
            <View className="mb-6">
              <Text className="text-xs font-semibold text-gray-700 mb-1.5 ml-1">Địa chỉ Email</Text>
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
                <Text className="text-white font-bold text-base">Gửi mã xác thực OTP</Text>
              )}
            </TouchableOpacity>
          </>
        )}

        {/* STEP 2: Verify OTP First */}
        {step === 2 && (
          <>
            <View className="mb-6">
              <Text className="text-xs font-semibold text-gray-700 mb-1.5 ml-1">
                Mã xác thực (OTP 6 số)
              </Text>
              <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-3 focus:border-emerald-500">
                <ShieldCheck size={18} color="#9ca3af" />
                <Controller
                  control={otpControl}
                  name="code"
                  render={({ field: { value, onChange } }) => (
                    <TextInput
                      value={value}
                      onChangeText={onChange}
                      placeholder="Nhập 6 chữ số"
                      placeholderTextColor="#9ca3af"
                      keyboardType="number-pad"
                      maxLength={8}
                      className="ml-2.5 flex-1 text-base text-gray-900 tracking-widest font-bold"
                    />
                  )}
                />
              </View>
              {otpErrors.code ? (
                <Text className="text-[11px] text-red-500 mt-1.5 ml-1">
                  {otpErrors.code.message}
                </Text>
              ) : (
                <Text className="text-[11px] text-gray-400 mt-1.5 ml-1">
                  Kiểm tra hòm thư đến hoặc thư rác/spam của email {submittedEmail}.
                </Text>
              )}
            </View>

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
                <Text className="text-white font-bold text-base">Xác nhận mã OTP & Tiếp tục</Text>
              )}
            </TouchableOpacity>

            <View className="flex-row justify-between items-center mt-5 px-1">
              <TouchableOpacity onPress={onResendOtp} disabled={loading}>
                <Text className="text-xs text-emerald-600 font-semibold">Gửi lại mã OTP</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setStep(1)} disabled={loading}>
                <Text className="text-xs text-gray-500 font-medium">Đổi email nhận mã</Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {/* STEP 3: Enter New Password & Persist to RDS */}
        {step === 3 && (
          <>
            <View className="mb-4">
              <Text className="text-xs font-semibold text-gray-700 mb-1.5 ml-1">Mật khẩu mới</Text>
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
              {newPasswordErrors.newPassword ? (
                <Text className="text-[11px] text-red-500 mt-1.5 ml-1">
                  {newPasswordErrors.newPassword.message}
                </Text>
              ) : (
                <Text className="text-[11px] text-gray-400 mt-1.5 ml-1">
                  Tối thiểu 8 ký tự bất kỳ (không bắt buộc ký tự đặc biệt hay chữ hoa).
                </Text>
              )}
            </View>

            <View className="mb-6">
              <Text className="text-xs font-semibold text-gray-700 mb-1.5 ml-1">
                Xác nhận mật khẩu mới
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

            <TouchableOpacity
              onPress={onSetNewPassword}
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
                <Text className="text-white font-bold text-base">Lưu mật khẩu & Đăng nhập</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setStep(2)} className="mt-4 py-2 items-center">
              <Text className="text-xs text-gray-500 font-medium">Nhập lại mã xác thực OTP</Text>
            </TouchableOpacity>
          </>
        )}

        {/* Required for Clerk Turnstile CAPTCHA on Web */}
        <View nativeID="clerk-captcha" />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
