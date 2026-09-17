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
import { useMutation } from '@apollo/client/react';
import { SYNC_CURRENT_USER } from '@/graphql/mutations/auth.mutations';
import { Mail, Lock, KeyRound, ShieldCheck, AlertCircle, ArrowLeft, X, CheckCircle2 } from 'lucide-react-native';
import { translateClerkError } from '@/lib/clerk-error-translator';
import { GoogleIcon } from '@/components/icons/google-icon';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { signIn, setActive, isLoaded } = useSignIn();
  const { startOAuthFlow: startGoogleOAuth } = useOAuth({
    strategy: 'oauth_google',
  });
  const [syncCurrentUser] = useMutation<any>(SYNC_CURRENT_USER);

  // 3-Step Flow: 1 = Email, 2 = Verify OTP, 3 = New Password
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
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
    setSuccessMessage(null);
    setIsGoogleAccount(false);

    try {
      await signIn.create({
        strategy: 'reset_password_email_code',
        identifier: trimmedEmail,
      });
      setSuccessMessage(`Mã xác thực đã được gửi tới ${trimmedEmail}.`);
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
          'Email này được đăng ký trực tiếp bằng tài khoản Google. Bạn có thể bấm nút "Tiếp tục với Google" bên dưới để đăng nhập ngay mà không cần mật khẩu.'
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

  // Step 2: Verify OTP Code before showing Password input
  const onVerifyOtp = useCallback(async () => {
    if (!isLoaded || !signIn) return;

    const trimmedCode = code.trim();
    if (!trimmedCode) {
      setErrorMessage('Vui lòng nhập mã xác thực OTP.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      // Attempt verification of OTP code
      const result = await signIn.attemptFirstFactor({
        strategy: 'reset_password_email_code',
        code: trimmedCode,
      });

      console.log('Clerk OTP attempt result status:', result.status);

      if (
        result.status === 'needs_new_password' ||
        result.status === 'needs_first_factor'
      ) {
        setSuccessMessage('Mã xác thực chính xác! Vui lòng thiết lập mật khẩu mới.');
        setStep(3);
      } else if (result.status === 'complete') {
        // Edge case: In case session already finalized
        await setActive({ session: result.createdSessionId });
        router.replace('/(tabs)');
      } else {
        // Advance to step 3 to input password
        setStep(3);
      }
    } catch (err: any) {
      console.error('OTP verification error:', err);
      const firstError = err?.errors?.[0];
      const errCode = firstError?.code || '';
      const rawMsg = (firstError?.longMessage || firstError?.message || '').toLowerCase();

      // If Clerk says password is required for this attempt, the OTP is good and expects password
      if (
        errCode === 'form_password_missing' ||
        errCode === 'param_missing' ||
        rawMsg.includes('password')
      ) {
        setSuccessMessage('Mã xác thực hợp lệ! Hãy nhập mật khẩu mới.');
        setStep(3);
      } else {
        setErrorMessage(
          translateClerkError(
            err,
            'Mã xác thực không chính xác hoặc đã hết hạn. Vui lòng kiểm tra lại.'
          )
        );
      }
    } finally {
      setLoading(false);
    }
  }, [isLoaded, signIn, code, setActive, router]);

  // Step 3: Set New Password & Sync with PostgreSQL RDS
  const onSetNewPassword = useCallback(async () => {
    if (!isLoaded || !signIn) return;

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
    setSuccessMessage(null);

    try {
      let result: any;

      // Method 1: Try resetPassword if available
      if (typeof (signIn as any).resetPassword === 'function') {
        try {
          result = await (signIn as any).resetPassword({
            password: newPassword,
          });
        } catch (e: any) {
          console.warn('resetPassword method failed, trying attemptFirstFactor fallback:', e);
          result = await signIn.attemptFirstFactor({
            strategy: 'reset_password_email_code',
            code: code.trim(),
            password: newPassword,
          });
        }
      } else {
        result = await signIn.attemptFirstFactor({
          strategy: 'reset_password_email_code',
          code: code.trim(),
          password: newPassword,
        });
      }

      if (result.status === 'complete') {
        const sessionId = result.createdSessionId;
        await setActive({ session: sessionId });

        // Zero-Trust: Hash and synchronize new password to PostgreSQL RDS
        try {
          const sessionToken =
            (await (signIn as any).createdSession?.getToken()) || null;
          console.log('[RouteShare] Syncing updated password to PostgreSQL RDS...');
          await syncCurrentUser({
            variables: {
              token: sessionToken,
              password: newPassword, // Backend will bcrypt hash and save to users.password_hash
            },
          });
          console.log('[RouteShare] Successfully persisted password in PostgreSQL RDS!');
        } catch (syncErr: any) {
          console.warn('[RouteShare Sync Warning]: Could not persist password to RDS:', syncErr);
        }

        router.replace('/(tabs)');
      } else {
        setErrorMessage('Đặt lại mật khẩu chưa hoàn tất. Vui lòng thử lại.');
      }
    } catch (err: any) {
      console.error('Password reset submit error:', err);
      setErrorMessage(
        translateClerkError(err, 'Đặt lại mật khẩu thất bại. Vui lòng thử lại.')
      );
    } finally {
      setLoading(false);
    }
  }, [isLoaded, signIn, code, newPassword, confirmPassword, setActive, syncCurrentUser, router]);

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
          <View
            className={`h-1 w-10 ${step >= 2 ? 'bg-emerald-500' : 'bg-gray-200'}`}
          />
          <View
            className={`w-8 h-8 rounded-full items-center justify-center ${
              step >= 2 ? 'bg-emerald-500' : 'bg-gray-200'
            }`}
          >
            <Text className="text-xs font-bold text-white">2</Text>
          </View>
          <View
            className={`h-1 w-10 ${step >= 3 ? 'bg-emerald-500' : 'bg-gray-200'}`}
          />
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
            {step === 2 && `Mã xác thực 6 số đã gửi tới ${email}. Vui lòng nhập mã để tiếp tục.`}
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
                  Gửi mã xác thực OTP
                </Text>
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
                <TextInput
                  value={code}
                  onChangeText={setCode}
                  placeholder="Nhập 6 chữ số"
                  placeholderTextColor="#9ca3af"
                  keyboardType="number-pad"
                  maxLength={8}
                  className="ml-2.5 flex-1 text-base text-gray-900 tracking-widest font-bold"
                />
              </View>
              <Text className="text-[11px] text-gray-400 mt-1.5 ml-1">
                Kiểm tra hòm thư đến hoặc thư rác/spam của email {email}.
              </Text>
            </View>

            <TouchableOpacity
              onPress={onVerifyOtp}
              disabled={loading || !code.trim()}
              className={`rounded-xl py-3.5 items-center justify-center shadow-md ${
                loading || !code.trim()
                  ? 'bg-emerald-300 shadow-none'
                  : 'bg-emerald-500 shadow-emerald-200 active:bg-emerald-600'
              }`}
            >
              {loading ? (
                <ActivityIndicator color="#ffffff" size="small" />
              ) : (
                <Text className="text-white font-bold text-base">
                  Xác nhận mã OTP & Tiếp tục
                </Text>
              )}
            </TouchableOpacity>

            <View className="flex-row justify-between items-center mt-5 px-1">
              <TouchableOpacity onPress={onRequestReset} disabled={loading}>
                <Text className="text-xs text-emerald-600 font-semibold">
                  Gửi lại mã OTP
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setStep(1)} disabled={loading}>
                <Text className="text-xs text-gray-500 font-medium">
                  Đổi email nhận mã
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {/* STEP 3: Enter New Password & Persist to RDS */}
        {step === 3 && (
          <>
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
                Tối thiểu 8 ký tự bất kỳ (không bắt buộc ký tự đặc biệt hay chữ hoa).
              </Text>
            </View>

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

            <TouchableOpacity
              onPress={onSetNewPassword}
              disabled={loading || !newPassword || !confirmPassword}
              className={`rounded-xl py-3.5 items-center justify-center shadow-md ${
                loading || !newPassword || !confirmPassword
                  ? 'bg-emerald-300 shadow-none'
                  : 'bg-emerald-500 shadow-emerald-200 active:bg-emerald-600'
              }`}
            >
              {loading ? (
                <ActivityIndicator color="#ffffff" size="small" />
              ) : (
                <Text className="text-white font-bold text-base">
                  Lưu mật khẩu & Đăng nhập
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setStep(2)}
              className="mt-4 py-2 items-center"
            >
              <Text className="text-xs text-gray-500 font-medium">
                Nhập lại mã xác thực OTP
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
