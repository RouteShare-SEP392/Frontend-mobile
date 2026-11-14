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
import { ArrowLeft, X } from 'lucide-react-native';
import { Mail, CircleAlert, CircleCheck } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';
import { Button } from '@/components/ui/button';
import { RouteShareLogo } from '@/components/icons/routeshare-logo';
import { PasswordInput } from '@/components/ui/password-input';
import { OtpInput } from '@/components/ui/otp-input';
import { useForgotPassword } from '@/hooks/use-forgot-password';
import { colors } from '@/theme/colors';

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
      className="flex-1 bg-surface"
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
        keyboardShouldPersistTaps="handled"
        className="px-6 py-12"
      >
        {/* Back Button */}
        <TouchableOpacity
          onPress={handleBack}
          className="w-10 h-10 rounded-full bg-surface-muted items-center justify-center mb-6"
        >
          <Icon icon={ArrowLeft} size="md" tone="ink" />
        </TouchableOpacity>

        {/* Logo & Header */}
        <View className="items-center mb-8">
          <View className="mb-4 items-center justify-center">
            <RouteShareLogo size={64} />
          </View>
          <Text className="text-2xl font-bold text-ink tracking-tight text-center">
            {getHeaderTitle()}
          </Text>
          <Text className="text-sm text-muted mt-2 text-center">{getHeaderSubtitle()}</Text>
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

        {step === 1 && (
          /* Step 1: Request OTP Form */
          <>
            <View className="mb-6">
              <Text className="text-xs font-semibold text-ink mb-1.5 ml-1">Email tài khoản</Text>
              <View
                className={`flex-row items-center bg-surface border rounded-xl px-3.5 min-h-[48px] ${
                  emailErrors.email ? 'border-danger' : 'border-border focus:border-primary'
                }`}
              >
                <Icon icon={Mail} size="sm" tone="subtle" />
                <Controller
                  control={emailControl}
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
              {emailErrors.email && (
                <Text className="text-[11px] text-danger mt-1.5 ml-1">
                  {emailErrors.email.message}
                </Text>
              )}
            </View>

            <Button onPress={onRequestReset} loading={loading} size="lg">
              Gửi mã xác thực
            </Button>
          </>
        )}

        {step === 2 && (
          /* Step 2: 6-Digit OTP Verification Screen Only */
          <>
            <View className="mb-6">
              <Text className="text-xs font-semibold text-ink mb-3 text-center">
                Nhập mã xác thực 6 chữ số
              </Text>
              <Controller
                control={otpControl}
                name="otp"
                render={({ field: { value, onChange } }) => (
                  <OtpInput value={value} onChangeText={onChange} hasError={!!otpErrors.otp} />
                )}
              />
              {otpErrors.otp && (
                <Text className="text-[11px] text-danger mt-1.5 text-center">
                  {otpErrors.otp.message}
                </Text>
              )}
            </View>

            {/* Verify OTP Button */}
            <Button onPress={onVerifyOtp} loading={loading} size="lg">
              Xác nhận mã OTP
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

            {/* Back to Step 1 */}
            <TouchableOpacity onPress={() => setStep(1)} className="mt-4 py-2 items-center">
              <Text className="text-xs text-muted font-medium">Thay đổi email nhận mã</Text>
            </TouchableOpacity>
          </>
        )}

        {step === 3 && (
          /* Step 3: Enter New Password Screen */
          <>
            {/* New Password */}
            <View className="mb-4">
              <Text className="text-xs font-semibold text-ink mb-1.5 ml-1">
                Mật khẩu mới (tối thiểu 8 ký tự)
              </Text>
              <Controller
                control={newPasswordControl}
                name="newPassword"
                render={({ field: { value, onChange } }) => (
                  <PasswordInput
                    value={value}
                    onChangeText={onChange}
                    placeholder="Nhập mật khẩu mới"
                    hasError={!!newPasswordErrors.newPassword}
                  />
                )}
              />
              {newPasswordErrors.newPassword && (
                <Text className="text-[11px] text-danger mt-1.5 ml-1">
                  {newPasswordErrors.newPassword.message}
                </Text>
              )}
            </View>

            {/* Confirm New Password */}
            <View className="mb-6">
              <Text className="text-xs font-semibold text-ink mb-1.5 ml-1">
                Xác nhận lại mật khẩu mới
              </Text>
              <Controller
                control={newPasswordControl}
                name="confirmPassword"
                render={({ field: { value, onChange } }) => (
                  <PasswordInput
                    value={value}
                    onChangeText={onChange}
                    placeholder="Nhập lại mật khẩu mới"
                    hasError={!!newPasswordErrors.confirmPassword}
                  />
                )}
              />
              {newPasswordErrors.confirmPassword && (
                <Text className="text-[11px] text-danger mt-1.5 ml-1">
                  {newPasswordErrors.confirmPassword.message}
                </Text>
              )}
            </View>

            {/* Submit Button */}
            <Button onPress={onResetPassword} loading={loading} size="lg">
              Đổi mật khẩu
            </Button>
          </>
        )}

        <View className="flex-row justify-center items-center mt-6">
          <Text className="text-sm text-muted">Đã nhớ mật khẩu? </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/sign-in')}>
            <Text className="text-sm font-bold text-primary">Đăng nhập ngay</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
