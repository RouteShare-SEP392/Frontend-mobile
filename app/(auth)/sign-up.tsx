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
import { Mail, CircleAlert, UserRound, CircleCheck } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';
import { Button } from '@/components/ui/button';
import { RouteShareLogo } from '@/components/icons/routeshare-logo';
import { PasswordInput } from '@/components/ui/password-input';
import { OtpInput } from '@/components/ui/otp-input';
import { useSignUp } from '@/hooks/use-sign-up';
import { colors } from '@/theme/colors';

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
      className="flex-1 bg-surface"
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
          <Text className="text-2xl font-bold text-ink tracking-tight">
            {step === 1 ? 'Tạo tài khoản RouteShare' : 'Xác thực mã OTP'}
          </Text>
          <Text className="text-sm text-muted mt-1 text-center">
            {step === 1
              ? 'Gia nhập cộng đồng chia sẻ chuyến đi văn minh'
              : `Mã xác thực 6 số đã được gửi tới email ${submittedEmail}`}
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

        {/* Success Alert */}
        {successMessage && (
          <View className="flex-row items-center bg-primary-soft border border-primary-border rounded-xl p-3.5 mb-4">
            <Icon icon={CircleCheck} size="md" tone="primary" />
            <Text className="ml-2 text-xs text-primary flex-1 leading-4">{successMessage}</Text>
          </View>
        )}

        {step === 1 ? (
          <>
            {/* Input: Full Name */}
            <View className="mb-4">
              <Text className="text-xs font-semibold text-ink mb-1.5 ml-1">Họ và tên</Text>
              <View
                className={`flex-row items-center bg-surface border rounded-xl px-3.5 min-h-[48px] ${
                  formErrors.fullName ? 'border-danger' : 'border-border focus:border-primary'
                }`}
              >
                <Icon icon={UserRound} size="sm" tone="subtle" />
                <Controller
                  control={control}
                  name="fullName"
                  render={({ field: { value, onChange } }) => (
                    <TextInput
                      value={value}
                      onChangeText={onChange}
                      placeholder="Nguyễn Văn A"
                      placeholderTextColor={colors.textSubtle}
                      autoCapitalize="words"
                      className="ml-2.5 flex-1 text-[15px] text-ink"
                    />
                  )}
                />
              </View>
              {formErrors.fullName && (
                <Text className="text-[11px] text-danger mt-1.5 ml-1">
                  {formErrors.fullName.message}
                </Text>
              )}
            </View>

            {/* Input: Email */}
            <View className="mb-4">
              <Text className="text-xs font-semibold text-ink mb-1.5 ml-1">Email</Text>
              <View
                className={`flex-row items-center bg-surface border rounded-xl px-3.5 min-h-[48px] ${
                  formErrors.email ? 'border-danger' : 'border-border focus:border-primary'
                }`}
              >
                <Icon icon={Mail} size="sm" tone="subtle" />
                <Controller
                  control={control}
                  name="email"
                  render={({ field: { value, onChange } }) => (
                    <TextInput
                      value={value}
                      onChangeText={onChange}
                      placeholder="routeshare@gmail.com"
                      placeholderTextColor={colors.textSubtle}
                      autoCapitalize="none"
                      keyboardType="email-address"
                      className="ml-2.5 flex-1 text-[15px] text-ink"
                    />
                  )}
                />
              </View>
              {formErrors.email && (
                <Text className="text-[11px] text-danger mt-1.5 ml-1">
                  {formErrors.email.message}
                </Text>
              )}
            </View>

            {/* Input: Password */}
            <View className="mb-4">
              <Text className="text-xs font-semibold text-ink mb-1.5 ml-1">
                Mật khẩu (tối thiểu 8 ký tự)
              </Text>
              <Controller
                control={control}
                name="password"
                render={({ field: { value, onChange } }) => (
                  <PasswordInput
                    value={value}
                    onChangeText={onChange}
                    placeholder="Tạo mật khẩu an toàn"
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

            {/* Input: Confirm Password */}
            <View className="mb-6">
              <Text className="text-xs font-semibold text-ink mb-1.5 ml-1">Nhập lại mật khẩu</Text>
              <Controller
                control={control}
                name="confirmPassword"
                render={({ field: { value, onChange } }) => (
                  <PasswordInput
                    value={value}
                    onChangeText={onChange}
                    placeholder="Xác nhận lại mật khẩu"
                    hasError={!!formErrors.confirmPassword}
                  />
                )}
              />
              {formErrors.confirmPassword && (
                <Text className="text-[11px] text-danger mt-1.5 ml-1">
                  {formErrors.confirmPassword.message}
                </Text>
              )}
            </View>

            {/* Submit Button */}
            <Button onPress={onSignUpPress} loading={loading} size="lg">
              Tiếp tục
            </Button>
          </>
        ) : (
          /* Step 2: Only 6-digit OTP input box */
          <>
            <View className="mb-6">
              <Text className="text-xs font-semibold text-ink mb-3 text-center">
                Nhập mã xác thực 6 chữ số
              </Text>
              <Controller
                control={otpControl}
                name="code"
                render={({ field: { value, onChange } }) => (
                  <OtpInput value={value} onChangeText={onChange} hasError={!!otpErrors.code} />
                )}
              />
              {otpErrors.code && (
                <Text className="text-[11px] text-danger mt-1.5 text-center">
                  {otpErrors.code.message}
                </Text>
              )}
            </View>

            {/* Verify Button */}
            <Button onPress={onVerifyOtpPress} loading={loading} size="lg">
              Xác nhận & Hoàn tất
            </Button>

            {/* Resend OTP */}
            <View className="flex-row justify-center items-center mt-4">
              <Text className="text-xs text-muted">Chưa nhận được mã? </Text>
              <TouchableOpacity onPress={onResendOtp} disabled={resendCooldown > 0 || loading}>
                <Text
                  className={`text-xs font-bold ${
                    resendCooldown > 0 ? 'text-muted' : 'text-primary'
                  }`}
                >
                  {resendCooldown > 0 ? `Gửi lại sau (${resendCooldown}s)` : 'Gửi lại mã'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Back to form */}
            <TouchableOpacity onPress={() => setStep(1)} className="mt-4 py-2 items-center">
              <Text className="text-xs text-muted font-medium">Quay lại chỉnh sửa thông tin</Text>
            </TouchableOpacity>
          </>
        )}

        <View className="flex-row justify-center items-center mt-6">
          <Text className="text-sm text-muted">Đã có tài khoản? </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/sign-in')}>
            <Text className="text-sm font-bold text-primary">Đăng nhập</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
