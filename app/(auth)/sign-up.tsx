import React, { useState } from 'react';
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
import { useSignUp } from '@clerk/clerk-expo';
import { useMutation } from '@apollo/client/react';
import { SYNC_CURRENT_USER } from '@/graphql/mutations/auth.mutations';
import { Car, Mail, Lock, Phone, ShieldCheck, AlertCircle, X, User } from 'lucide-react-native';
import { translateClerkError } from '@/lib/clerk-error-translator';

export default function SignUpScreen() {
  const router = useRouter();
  const { signUp, setActive, isLoaded } = useSignUp();
  const [syncCurrentUser] = useMutation<any>(SYNC_CURRENT_USER);

  const [fullName, setFullName] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [pendingVerification, setPendingVerification] = useState(false);
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Step 1: Create user with Clerk
  const onSignUpPress = async () => {
    if (!isLoaded || !signUp) return;

    if (password.length < 8) {
      setErrorMessage('Mật khẩu phải có ít nhất 8 ký tự.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    try {
      const nameParts = fullName.trim().split(' ').filter(Boolean);
      const firstName = nameParts.length > 1 ? nameParts.slice(0, -1).join(' ') : nameParts[0] || '';
      const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';

      const signUpParams: any = {
        emailAddress: emailAddress.trim(),
        password,
      };

      if (firstName) {
        signUpParams.firstName = firstName;
      }
      if (lastName) {
        signUpParams.lastName = lastName;
      }
      if (fullName.trim()) {
        signUpParams.unsafeMetadata = { fullName: fullName.trim() };
      }

      if (phoneNumber.trim()) {
        signUpParams.phoneNumber = phoneNumber.trim();
      }

      await signUp.create(signUpParams);

      // Send OTP verification code
      await signUp.prepareEmailAddressVerification({ strategy: 'email_code' });
      setPendingVerification(true);
    } catch (err: any) {
      console.error('Sign up error:', err);
      setErrorMessage(
        translateClerkError(err, 'Đăng ký không thành công. Vui lòng kiểm tra lại thông tin.')
      );
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP
  const onVerifyPress = async () => {
    if (!isLoaded || !signUp) return;

    setLoading(true);
    setErrorMessage(null);

    try {
      const completeSignUp = await signUp.attemptEmailAddressVerification({
        code: code.trim(),
      });

      if (completeSignUp.status === 'complete') {
        await setActive({ session: completeSignUp.createdSessionId });

        // Persist password to PostgreSQL RDS
        try {
          const sessionToken =
            (await (signUp as any).createdSession?.getToken()) || null;
          await syncCurrentUser({
            variables: {
              token: sessionToken,
              password: password.trim(),
            },
          });
        } catch (syncErr) {
          console.warn('[RouteShare Sync Warning]: Could not persist password to RDS:', syncErr);
        }

        router.replace('/(tabs)');
      } else {
        console.log('Verification result:', completeSignUp);
        setErrorMessage('Xác thực chưa hoàn tất. Vui lòng thử lại.');
      }
    } catch (err: any) {
      setErrorMessage(
        translateClerkError(err, 'Mã xác thực không hợp lệ. Vui lòng thử lại.')
      );
    } finally {
      setLoading(false);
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
        {/* Header */}
        <View className="items-center mb-8">
          <View className="w-16 h-16 rounded-2xl bg-emerald-500 items-center justify-center mb-4 shadow-lg shadow-emerald-200">
            <Car size={36} color="#ffffff" strokeWidth={2.2} />
          </View>
          <Text className="text-2xl font-bold text-gray-900 tracking-tight">
            {pendingVerification ? 'Xác thực tài khoản' : 'Tạo tài khoản RouteShare'}
          </Text>
          <Text className="text-sm text-gray-500 mt-1 text-center">
            {pendingVerification
              ? `Nhập mã xác thực 6 số gửi đến ${emailAddress}`
              : 'Gia nhập cộng đồng chia sẻ chuyến đi văn minh'}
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

        {!pendingVerification ? (
          <>
            {/* Input: Full Name */}
            <View className="mb-4">
              <Text className="text-xs font-semibold text-gray-700 mb-1.5 ml-1">
                Họ và tên
              </Text>
              <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-3 focus:border-emerald-500">
                <User size={18} color="#9ca3af" />
                <TextInput
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="Nguyễn Văn A"
                  placeholderTextColor="#9ca3af"
                  autoCapitalize="words"
                  className="ml-2.5 flex-1 text-sm text-gray-900"
                />
              </View>
            </View>

            {/* Input: Email */}
            <View className="mb-4">
              <Text className="text-xs font-semibold text-gray-700 mb-1.5 ml-1">
                Email
              </Text>
              <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-3 focus:border-emerald-500">
                <Mail size={18} color="#9ca3af" />
                <TextInput
                  value={emailAddress}
                  onChangeText={setEmailAddress}
                  placeholder="nhap-email@example.com"
                  placeholderTextColor="#9ca3af"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  className="ml-2.5 flex-1 text-sm text-gray-900"
                />
              </View>
            </View>

            {/* Input: Phone Number */}
            <View className="mb-4">
              <Text className="text-xs font-semibold text-gray-700 mb-1.5 ml-1">
                Số điện thoại (+84...)
              </Text>
              <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-3 focus:border-emerald-500">
                <Phone size={18} color="#9ca3af" />
                <TextInput
                  value={phoneNumber}
                  onChangeText={setPhoneNumber}
                  placeholder="+84912345678"
                  placeholderTextColor="#9ca3af"
                  keyboardType="phone-pad"
                  className="ml-2.5 flex-1 text-sm text-gray-900"
                />
              </View>
            </View>

            {/* Input: Password */}
            <View className="mb-6">
              <Text className="text-xs font-semibold text-gray-700 mb-1.5 ml-1">
                Mật khẩu (tối thiểu 8 ký tự)
              </Text>
              <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-3 focus:border-emerald-500">
                <Lock size={18} color="#9ca3af" />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Tạo mật khẩu an toàn"
                  placeholderTextColor="#9ca3af"
                  secureTextEntry
                  autoCapitalize="none"
                  className="ml-2.5 flex-1 text-sm text-gray-900"
                />
              </View>
              <Text className="text-[11px] text-gray-400 mt-1.5 ml-1">
                Tối thiểu 8 ký tự bất kỳ (Hạn chế đặt mật khẩu đơn giản).
              </Text>
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              onPress={onSignUpPress}
              disabled={loading || !emailAddress || !password}
              className={`rounded-xl py-3.5 items-center justify-center shadow-md ${loading || !emailAddress || !password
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
          <>
            {/* Input: Verification Code */}
            <View className="mb-6">
              <Text className="text-xs font-semibold text-gray-700 mb-1.5 ml-1">
                Mã xác thực OTP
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

            {/* Verify Button */}
            <TouchableOpacity
              onPress={onVerifyPress}
              disabled={loading || !code}
              className={`rounded-xl py-3.5 items-center justify-center shadow-md ${loading || !code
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
              onPress={() => setPendingVerification(false)}
              className="mt-4 py-2 items-center"
            >
              <Text className="text-xs text-gray-500 font-medium">
                Quay lại thay đổi email
              </Text>
            </TouchableOpacity>
          </>
        )}

        {/* Footer Link */}
        <View className="flex-row justify-center items-center mt-6">
          <Text className="text-sm text-gray-500">Đã có tài khoản? </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/sign-in')}>
            <Text className="text-sm font-bold text-emerald-600">
              Đăng nhập
            </Text>
          </TouchableOpacity>
        </View>

        {/* Required for Clerk Turnstile CAPTCHA on Web */}
        <View nativeID="clerk-captcha" />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
