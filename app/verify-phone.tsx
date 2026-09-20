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
import { Phone, ShieldCheck, AlertCircle, CheckCircle2, ArrowLeft, RefreshCw } from 'lucide-react-native';
import { useAuth } from '@/context/auth.context';
import { usePhoneVerification } from '@/hooks/use-phone-verification';

export default function VerifyPhoneScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const {
    requestOtp,
    verifyPhone,
    isSendingOtp,
    isVerifying,
    cooldown,
    errorMessage,
    successMessage,
    clearMessages,
  } = usePhoneVerification();

  const [step, setStep] = useState<1 | 2>(1);
  const [phoneNumber, setPhoneNumber] = useState<string>(user?.phone || '');
  const [otpCode, setOtpCode] = useState<string>('');
  const [localError, setLocalError] = useState<string | null>(null);

  // Validate Vietnamese phone format: 10 digits starting with 03, 05, 07, 08, 09 or +84
  const validatePhone = (phone: string): boolean => {
    const vnPhoneRegex = /^(0|\+84)(3|5|7|8|9)[0-9]{8}$/;
    return vnPhoneRegex.test(phone.trim());
  };

  const handleSendOtp = async () => {
    setLocalError(null);
    clearMessages();

    const clean = phoneNumber.trim();
    if (!clean) {
      setLocalError('Vui lòng nhập số điện thoại.');
      return;
    }
    if (!validatePhone(clean)) {
      setLocalError('Số điện thoại không đúng định dạng di động Việt Nam (VD: 0912345678).');
      return;
    }

    const ok = await requestOtp(clean);
    if (ok) {
      setStep(2);
    }
  };

  const handleVerifyOtp = async () => {
    setLocalError(null);
    clearMessages();

    const cleanOtp = otpCode.trim();
    if (!cleanOtp || cleanOtp.length !== 6) {
      setLocalError('Mã xác thực OTP phải gồm đúng 6 chữ số.');
      return;
    }

    const updated = await verifyPhone(phoneNumber.trim(), cleanOtp);
    if (updated) {
      // Delay slightly so user sees the green success message before pop
      setTimeout(() => {
        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace('/(tabs)');
        }
      }, 1200);
    }
  };

  const handleResendOtp = async () => {
    if (cooldown > 0) return;
    setOtpCode('');
    setLocalError(null);
    await requestOtp(phoneNumber.trim());
  };

  const currentError = localError || errorMessage;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-white"
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        className="px-6 py-10"
      >
        {/* Top Bar with Back Button */}
        <View className="flex-row items-center mb-8">
          <TouchableOpacity
            onPress={() => {
              if (step === 2) {
                setStep(1);
                clearMessages();
                setLocalError(null);
              } else {
                router.back();
              }
            }}
            className="w-10 h-10 items-center justify-center rounded-full bg-gray-100 mr-3"
            accessibilityLabel="Quay lại"
          >
            <ArrowLeft size={20} color="#374151" />
          </TouchableOpacity>
          <Text className="text-xl font-bold text-gray-900">
            {step === 1 ? 'Xác thực số điện thoại' : 'Nhập mã xác thực SMS'}
          </Text>
        </View>

        {/* Icon & Subtitle Header */}
        <View className="items-center mb-8">
          <View className="w-16 h-16 rounded-full bg-emerald-50 items-center justify-center mb-3">
            {step === 1 ? (
              <Phone size={32} color="#10b981" />
            ) : (
              <ShieldCheck size={32} color="#10b981" />
            )}
          </View>
          <Text className="text-sm text-gray-500 text-center px-4">
            {step === 1
              ? 'Xác minh số điện thoại chính chủ để đảm bảo an toàn và liên lạc thuận tiện trong mọi chuyến đi.'
              : `Mã OTP 6 chữ số đã được gửi qua SMS tới số ${phoneNumber.trim()}`}
          </Text>
        </View>

        {/* Global Error Banner */}
        {currentError && (
          <View className="flex-row items-center bg-red-50 border border-red-200 rounded-xl p-3 mb-6">
            <AlertCircle size={18} color="#ef4444" />
            <Text className="text-xs text-red-600 ml-2 flex-1">{currentError}</Text>
          </View>
        )}

        {/* Global Success Banner */}
        {successMessage && (
          <View className="flex-row items-center bg-emerald-50 border border-emerald-200 rounded-xl p-3 mb-6">
            <CheckCircle2 size={18} color="#10b981" />
            <Text className="text-xs text-emerald-700 ml-2 flex-1">{successMessage}</Text>
          </View>
        )}

        {step === 1 ? (
          /* Step 1: Input Phone Number */
          <View>
            <View className="mb-6">
              <Text className="text-xs font-semibold text-gray-700 mb-1.5 ml-1">
                Số điện thoại di động
              </Text>
              <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-3 focus:border-emerald-500">
                <Phone size={18} color="#9ca3af" />
                <TextInput
                  value={phoneNumber}
                  onChangeText={(text) => {
                    setPhoneNumber(text);
                    if (localError) setLocalError(null);
                  }}
                  placeholder="0912345678"
                  placeholderTextColor="#9ca3af"
                  keyboardType="phone-pad"
                  autoFocus
                  className="ml-2.5 flex-1 text-base text-gray-900"
                />
              </View>
              <Text className="text-[11px] text-gray-400 mt-1.5 ml-1">
                Đầu số hợp lệ: 03x, 05x, 07x, 08x, 09x (hoặc +84)
              </Text>
            </View>

            <TouchableOpacity
              onPress={handleSendOtp}
              disabled={isSendingOtp}
              className={`rounded-xl py-3.5 items-center justify-center shadow-md ${
                isSendingOtp
                  ? 'bg-emerald-300 shadow-none'
                  : 'bg-emerald-500 shadow-emerald-200 active:bg-emerald-600'
              }`}
            >
              {isSendingOtp ? (
                <ActivityIndicator color="#ffffff" size="small" />
              ) : (
                <Text className="text-white font-bold text-base">Gửi mã xác thực qua SMS</Text>
              )}
            </TouchableOpacity>
          </View>
        ) : (
          /* Step 2: Input 6-digit OTP */
          <View>
            <View className="mb-6">
              <Text className="text-xs font-semibold text-gray-700 mb-2 ml-1 text-center">
                Mã xác thực 6 chữ số
              </Text>
              <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 focus:border-emerald-500">
                <ShieldCheck size={22} color="#10b981" />
                <TextInput
                  value={otpCode}
                  onChangeText={(text) => {
                    setOtpCode(text.replace(/[^0-9]/g, ''));
                    if (localError) setLocalError(null);
                  }}
                  placeholder="123456"
                  placeholderTextColor="#9ca3af"
                  keyboardType="numeric"
                  maxLength={6}
                  autoFocus
                  className="ml-3 flex-1 text-2xl text-center text-gray-900 font-bold tracking-[10px]"
                />
              </View>
            </View>

            {/* Resend OTP button with cooldown */}
            <View className="items-center mb-6">
              <TouchableOpacity
                onPress={handleResendOtp}
                disabled={cooldown > 0 || isSendingOtp}
                className="flex-row items-center py-2 px-3"
              >
                <RefreshCw
                  size={14}
                  color={cooldown > 0 ? '#9ca3af' : '#10b981'}
                  className="mr-1.5"
                />
                <Text
                  className={`text-xs font-medium ${
                    cooldown > 0 ? 'text-gray-400' : 'text-emerald-600 underline'
                  }`}
                >
                  {cooldown > 0
                    ? `Gửi lại mã sau ${cooldown}s`
                    : 'Không nhận được mã? Gửi lại'}
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={handleVerifyOtp}
              disabled={isVerifying || otpCode.length !== 6}
              className={`rounded-xl py-3.5 items-center justify-center shadow-md ${
                isVerifying || otpCode.length !== 6
                  ? 'bg-emerald-300 shadow-none'
                  : 'bg-emerald-500 shadow-emerald-200 active:bg-emerald-600'
              }`}
            >
              {isVerifying ? (
                <ActivityIndicator color="#ffffff" size="small" />
              ) : (
                <Text className="text-white font-bold text-base">Xác nhận</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                setStep(1);
                clearMessages();
                setLocalError(null);
              }}
              className="mt-4 py-2 items-center"
            >
              <Text className="text-xs text-gray-500">Đổi số điện thoại khác</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
