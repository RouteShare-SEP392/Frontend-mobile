import React, { useState, useCallback, useEffect } from 'react';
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
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { Car, Mail, Lock, AlertCircle, ShieldCheck, X } from 'lucide-react-native';
import { translateClerkError } from '@/lib/clerk-error-translator';
import { GoogleIcon } from '@/components/icons/google-icon';

// Complete any pending auth session
WebBrowser.maybeCompleteAuthSession();

// Warm up Android browser custom tabs for smoother OAuth
function useWarmUpBrowser() {
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    void WebBrowser.warmUpAsync();
    return () => {
      void WebBrowser.coolDownAsync();
    };
  }, []);
}

export default function SignInScreen() {
  useWarmUpBrowser();
  const router = useRouter();
  const { signIn, setActive, isLoaded } = useSignIn();
  const { startOAuthFlow: startGoogleOAuth } = useOAuth({
    strategy: 'oauth_google',
  });

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [pending2FA, setPending2FA] = useState(false);
  const [secondFactorCode, setSecondFactorCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const onSignInPress = useCallback(async () => {
    if (!isLoaded || !signIn) return;

    if (password.length < 8) {
      setErrorMessage('Mật khẩu phải có ít nhất 8 ký tự.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    try {
      const result = await signIn.create({
        identifier: identifier.trim(),
        password,
      });

      if (result.status === 'complete') {
        await setActive({ session: result.createdSessionId });
        router.replace('/(tabs)');
      } else if (result.status === 'needs_second_factor') {
        setPending2FA(true);
        const emailFactor = (result as any).supportedSecondFactors?.find(
          (f: any) => f.strategy === 'email_code'
        );
        if (emailFactor) {
          await signIn.prepareSecondFactor({ strategy: 'email_code' });
        }
      } else if (result.status === 'needs_first_factor') {
        const emailFactor = (result as any).supportedFirstFactors?.find(
          (f: any) => f.strategy === 'email_code'
        );
        if (emailFactor) {
          await signIn.prepareFirstFactor({
            strategy: 'email_code',
            emailAddressId: emailFactor.emailAddressId,
          });
          setPending2FA(true);
        } else {
          setErrorMessage(`Đăng nhập yêu cầu bước bổ sung: ${result.status}`);
        }
      } else {
        setErrorMessage(`Trạng thái đăng nhập: ${result.status}`);
      }
    } catch (err: any) {
      setErrorMessage(
        translateClerkError(err, 'Đăng nhập không thành công. Vui lòng kiểm tra lại thông tin.')
      );
    } finally {
      setLoading(false);
    }
  }, [isLoaded, signIn, identifier, password, setActive, router]);

  const onVerify2FAPress = useCallback(async () => {
    if (!isLoaded || !signIn) return;

    setLoading(true);
    setErrorMessage(null);

    try {
      let completeResult: any;
      if (signIn.status === 'needs_second_factor') {
        completeResult = await signIn.attemptSecondFactor({
          strategy: 'email_code',
          code: secondFactorCode.trim(),
        });
      } else if (signIn.status === 'needs_first_factor') {
        completeResult = await signIn.attemptFirstFactor({
          strategy: 'email_code',
          code: secondFactorCode.trim(),
        });
      }

      if (completeResult?.status === 'complete') {
        await setActive({ session: completeResult.createdSessionId });
        router.replace('/(tabs)');
      } else {
        setErrorMessage('Mã xác thực không hợp lệ hoặc chưa hoàn tất.');
      }
    } catch (err: any) {
      setErrorMessage(
        translateClerkError(err, 'Xác thực mã thất bại. Vui lòng kiểm tra lại.')
      );
    } finally {
      setLoading(false);
    }
  }, [isLoaded, signIn, secondFactorCode, setActive, router]);

  const onGoogleSignInPress = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage(null);

      const result = await startGoogleOAuth();

      // Silent return if user simply dismissed or closed browser popup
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
        {/* Brand Header */}
        <View className="items-center mb-8">
          <View className="w-16 h-16 rounded-2xl bg-emerald-500 items-center justify-center mb-4 shadow-lg shadow-emerald-200">
            <Car size={36} color="#ffffff" strokeWidth={2.2} />
          </View>
          <Text className="text-2xl font-bold text-gray-900 tracking-tight">
            RouteShare
          </Text>
          <Text className="text-sm text-gray-500 mt-1 text-center">
            Chia sẻ chuyến đi • San sẻ chi phí • Gắn kết cộng đồng
          </Text>
        </View>

        {/* Error Alert */}
        {errorMessage && (
          <View className="flex-row items-center justify-between bg-red-50 border border-red-200 rounded-xl p-3.5 mb-4">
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
              <Text className="font-semibold text-gray-800 text-sm">
                Tiếp tục với Google
              </Text>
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
              <Text className="text-xs font-semibold text-gray-700 mb-1.5 ml-1">
                Email hoặc Số điện thoại
              </Text>
              <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-3 focus:border-emerald-500">
                <Mail size={18} color="#9ca3af" />
                <TextInput
                  value={identifier}
                  onChangeText={setIdentifier}
                  placeholder="nhap-email@example.com hoặc 0912..."
                  placeholderTextColor="#9ca3af"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  className="ml-2.5 flex-1 text-sm text-gray-900"
                />
              </View>
            </View>

            {/* Input: Password */}
            <View className="mb-6">
              <View className="flex-row justify-between items-center mb-1.5 ml-1">
                <Text className="text-xs font-semibold text-gray-700">
                  Mật khẩu
                </Text>
                <TouchableOpacity onPress={() => router.push('/(auth)/forgot-password')}>
                  <Text className="text-xs font-semibold text-emerald-600">
                    Quên mật khẩu?
                  </Text>
                </TouchableOpacity>
              </View>
              <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-3 focus:border-emerald-500">
                <Lock size={18} color="#9ca3af" />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Nhập mật khẩu"
                  placeholderTextColor="#9ca3af"
                  secureTextEntry
                  autoCapitalize="none"
                  className="ml-2.5 flex-1 text-sm text-gray-900"
                />
              </View>
              <Text className="text-[11px] text-gray-400 mt-1.5 ml-1">
                Mật khẩu chỉ cần tối thiểu 8 ký tự bất kỳ.
              </Text>
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              onPress={onSignInPress}
              disabled={loading || !identifier || !password}
              className={`rounded-xl py-3.5 items-center justify-center shadow-md ${loading || !identifier || !password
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
                <Text className="text-sm font-bold text-emerald-600">
                  Đăng ký ngay
                </Text>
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
                <TextInput
                  value={secondFactorCode}
                  onChangeText={setSecondFactorCode}
                  placeholder="Nhập 6 số xác thực"
                  placeholderTextColor="#9ca3af"
                  keyboardType="numeric"
                  className="ml-2.5 flex-1 text-sm text-gray-900 tracking-widest font-semibold"
                />
              </View>
            </View>

            {/* Verify 2FA Button */}
            <TouchableOpacity
              onPress={onVerify2FAPress}
              disabled={loading || !secondFactorCode}
              className={`rounded-xl py-3.5 items-center justify-center shadow-md ${loading || !secondFactorCode
                  ? 'bg-emerald-300 shadow-none'
                  : 'bg-emerald-500 shadow-emerald-200 active:bg-emerald-600'
                }`}
            >
              {loading ? (
                <ActivityIndicator color="#ffffff" size="small" />
              ) : (
                <Text className="text-white font-bold text-base">
                  Xác nhận & Hoàn tất
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setPending2FA(false)}
              className="mt-4 py-2 items-center"
            >
              <Text className="text-xs text-gray-500 font-medium">
                Quay lại màn hình đăng nhập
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
