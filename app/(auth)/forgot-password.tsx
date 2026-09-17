import React, { useState, useCallback } from 'react';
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
import { useRouter } from 'expo-router';
import { useSignIn, useOAuth } from '@clerk/clerk-expo';
import { Mail, Lock, KeyRound, ShieldCheck, AlertCircle, ArrowLeft, X } from 'lucide-react-native';
import { translateClerkError } from '@/lib/clerk-error-translator';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { signIn, setActive, isLoaded } = useSignIn();
  const { startOAuthFlow: startGoogleOAuth } = useOAuth({
    strategy: 'oauth_google',
  });

  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isGoogleAccount, setIsGoogleAccount] = useState(false);

  // Step 1: Request Password Reset OTP
  const onRequestReset = useCallback(async () => {
    if (!isLoaded || !signIn) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage('Vui lòng nhập địa chỉ email của bạn.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    setIsGoogleAccount(false);

    try {
      await signIn.create({
        strategy: 'reset_password_email_code',
        identifier: trimmedEmail,
      });
      setStep(2);
    } catch (err: any) {
      console.error('Password reset request error:', err);
      const firstError = err?.errors?.[0];
      const errCode = firstError?.code || '';
      const rawMsg = (firstError?.longMessage || firstError?.message || '').toLowerCase();

      // Detect if user account is Google OAuth only (no local password)
      if (
        errCode === 'strategy_for_user_invalid' ||
        rawMsg.includes('verification strategy is not valid') ||
        rawMsg.includes('strategy is not valid')
      ) {
        setIsGoogleAccount(true);
        setErrorMessage(
          'Email này được đăng ký trực tiếp bằng tài khoản Google (không sử dụng mật khẩu). Bạn có thể bấm nút "Tiếp tục với Google" bên dưới để đăng nhập ngay mà không cần mật khẩu.'
        );
      } else {
        setErrorMessage(
          translateClerkError(err, 'Không thể gửi mã xác thực. Vui lòng kiểm tra lại địa chỉ email.')
        );
      }
    } finally {
      setLoading(false);
    }
  }, [isLoaded, signIn, email]);

  // Step 2: Submit OTP and Set New Password
  const onResetPassword = useCallback(async () => {
    if (!isLoaded || !signIn) return;

    if (!code.trim()) {
      setErrorMessage('Vui lòng nhập mã xác thực OTP 6 số.');
      return;
    }

    if (newPassword.length < 8) {
      setErrorMessage('Mật khẩu mới phải có ít nhất 8 ký tự.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage('Mật khẩu xác nhận không khớp với mật khẩu mới.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    try {
      const result = await signIn.attemptFirstFactor({
        strategy: 'reset_password_email_code',
        code: code.trim(),
        password: newPassword,
      });

      if (result.status === 'complete') {
        await setActive({ session: result.createdSessionId });
        router.replace('/(tabs)');
      } else {
        setErrorMessage('Đặt lại mật khẩu chưa hoàn tất. Vui lòng thử lại.');
      }
    } catch (err: any) {
      console.error('Password reset submit error:', err);
      setErrorMessage(
        translateClerkError(err, 'Đặt lại mật khẩu thất bại. Vui lòng kiểm tra lại mã OTP.')
      );
    } finally {
      setLoading(false);
    }
  }, [isLoaded, signIn, code, newPassword, confirmPassword, setActive, router]);

  // 1-Tap Google Sign-in fallback for Google OAuth accounts
  const onGoogleSignInPress = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage(null);

      const result = await startGoogleOAuth();

      if (
        result?.authSessionResult?.type === 'cancel' ||
        result?.authSessionResult?.type === 'dismiss'
      ) {
        return;
      }

      const activeSessionId =
        result?.createdSessionId ||
        result?.signIn?.createdSessionId ||
        result?.signUp?.createdSessionId;

      if (activeSessionId && result?.setActive) {
        await result.setActive({ session: activeSessionId });
        router.replace('/(tabs)');
      } else {
        setErrorMessage('Đăng nhập bằng Google không thành công. Vui lòng thử lại.');
      }
    } catch (err: any) {
      console.error('Google OAuth error:', err);
      setErrorMessage(
        translateClerkError(err, 'Đăng nhập bằng Google thất bại. Vui lòng thử lại.')
      );
    } finally {
      setLoading(false);
    }
  }, [startGoogleOAuth, router]);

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
          onPress={() => router.replace('/(auth)/sign-in')}
          className="flex-row items-center mb-8 self-start"
        >
          <ArrowLeft size={20} color="#10b981" />
          <Text className="text-sm font-semibold text-emerald-600 ml-1.5">
            Quay lại Đăng nhập
          </Text>
        </TouchableOpacity>

        {/* Brand Header */}
        <View className="items-center mb-8">
          <View className="w-16 h-16 rounded-2xl bg-emerald-500 items-center justify-center mb-4 shadow-lg shadow-emerald-200">
            <KeyRound size={36} color="#ffffff" strokeWidth={2.2} />
          </View>
          <Text className="text-2xl font-bold text-gray-900 tracking-tight">
            {step === 1 ? 'Quên mật khẩu' : 'Đặt mật khẩu mới'}
          </Text>
          <Text className="text-sm text-gray-500 mt-1 text-center max-w-[280px]">
            {step === 1
              ? 'Nhập email tài khoản của bạn để nhận mã xác thực đặt lại mật khẩu'
              : `Nhập mã xác thực 6 số gửi đến ${email} và mật khẩu mới`}
          </Text>
        </View>

        {/* Error Alert */}
        {errorMessage && (
          <View className="flex-row items-center justify-between bg-red-50 border border-red-200 rounded-xl p-3.5 mb-5">
            <View className="flex-row items-center flex-1 mr-2">
              <AlertCircle size={18} color="#ef4444" />
              <Text className="ml-2 text-xs text-red-600 flex-1 leading-4">
                {errorMessage}
              </Text>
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
              <Text className="text-base mr-2.5">🌐</Text>
              <Text className="font-semibold text-gray-800 text-sm">
                Tiếp tục với Google (Đăng nhập ngay)
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {step === 1 ? (
          <>
            {/* Input: Email */}
            <View className="mb-6">
              <Text className="text-xs font-semibold text-gray-700 mb-1.5 ml-1">
                Địa chỉ Email
              </Text>
              <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-3 focus:border-emerald-500">
                <Mail size={18} color="#9ca3af" />
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="nhap-email@example.com"
                  placeholderTextColor="#9ca3af"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  className="ml-2.5 flex-1 text-sm text-gray-900"
                />
              </View>
            </View>

            {/* Request OTP Button */}
            <TouchableOpacity
              onPress={onRequestReset}
              disabled={loading || !email.trim()}
              className={`rounded-xl py-3.5 items-center justify-center shadow-md ${
                loading || !email.trim()
                  ? 'bg-emerald-300 shadow-none'
                  : 'bg-emerald-500 shadow-emerald-200 active:bg-emerald-600'
              }`}
            >
              {loading ? (
                <ActivityIndicator color="#ffffff" size="small" />
              ) : (
                <Text className="text-white font-bold text-base">
                  Gửi mã xác thực
                </Text>
              )}
            </TouchableOpacity>
          </>
        ) : (
          <>
            {/* Input: OTP Code */}
            <View className="mb-4">
              <Text className="text-xs font-semibold text-gray-700 mb-1.5 ml-1">
                Mã xác thực (OTP)
              </Text>
              <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-3 focus:border-emerald-500">
                <ShieldCheck size={18} color="#9ca3af" />
                <TextInput
                  value={code}
                  onChangeText={setCode}
                  placeholder="Nhập 6 số xác thực"
                  placeholderTextColor="#9ca3af"
                  keyboardType="numeric"
                  className="ml-2.5 flex-1 text-sm text-gray-900 tracking-widest font-semibold"
                />
              </View>
            </View>

            {/* Input: New Password */}
            <View className="mb-4">
              <Text className="text-xs font-semibold text-gray-700 mb-1.5 ml-1">
                Mật khẩu mới
              </Text>
              <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-3 focus:border-emerald-500">
                <Lock size={18} color="#9ca3af" />
                <TextInput
                  value={newPassword}
                  onChangeText={setNewPassword}
                  placeholder="Nhập mật khẩu mới"
                  placeholderTextColor="#9ca3af"
                  secureTextEntry
                  autoCapitalize="none"
                  className="ml-2.5 flex-1 text-sm text-gray-900"
                />
              </View>
              <Text className="text-[11px] text-gray-400 mt-1.5 ml-1">
                Chỉ cần tối thiểu 8 ký tự bất kỳ (không bắt buộc chữ hoa, số hay ký tự đặc biệt).
              </Text>
            </View>

            {/* Input: Confirm New Password */}
            <View className="mb-6">
              <Text className="text-xs font-semibold text-gray-700 mb-1.5 ml-1">
                Xác nhận mật khẩu mới
              </Text>
              <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-3 focus:border-emerald-500">
                <Lock size={18} color="#9ca3af" />
                <TextInput
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="Nhập lại mật khẩu mới"
                  placeholderTextColor="#9ca3af"
                  secureTextEntry
                  autoCapitalize="none"
                  className="ml-2.5 flex-1 text-sm text-gray-900"
                />
              </View>
            </View>

            {/* Reset Submit Button */}
            <TouchableOpacity
              onPress={onResetPassword}
              disabled={loading || !code || !newPassword || !confirmPassword}
              className={`rounded-xl py-3.5 items-center justify-center shadow-md ${
                loading || !code || !newPassword || !confirmPassword
                  ? 'bg-emerald-300 shadow-none'
                  : 'bg-emerald-500 shadow-emerald-200 active:bg-emerald-600'
              }`}
            >
              {loading ? (
                <ActivityIndicator color="#ffffff" size="small" />
              ) : (
                <Text className="text-white font-bold text-base">
                  Cập nhật mật khẩu
                </Text>
              )}
            </TouchableOpacity>

            {/* Resend Code / Back to step 1 */}
            <TouchableOpacity
              onPress={() => setStep(1)}
              className="mt-4 py-2 items-center"
            >
              <Text className="text-xs text-gray-500 font-medium">
                Đổi email nhận mã hoặc gửi lại
              </Text>
            </TouchableOpacity>
          </>
        )}

        {/* Required for Clerk Turnstile CAPTCHA on Web */}
        <View nativeID="clerk-captcha" />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
