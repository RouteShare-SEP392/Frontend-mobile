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
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Phone, CircleAlert, CircleCheck, RefreshCw } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import { Button } from '@/components/ui/button';
import { OtpInput } from '@/components/ui/otp-input';
import { UberTileIcon } from '@/components/ui/uber-tile-icon';
import { ScreenHeader } from '@/components/ui/screen-header';
import { useAuth } from '@/context/auth.context';
import { usePhoneVerification } from '@/hooks/use-phone-verification';
import { colors } from '@/theme/colors';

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
    <SafeAreaView className="flex-1 bg-surface" edges={['top', 'bottom']}>
      <ScreenHeader
        title={step === 1 ? 'Xác thực số điện thoại' : 'Nhập mã xác thực SMS'}
        onBack={() => {
          if (step === 2) {
            setStep(1);
            clearMessages();
            setLocalError(null);
            return;
          }
          if (router.canGoBack()) {
            router.back();
          } else {
            router.replace('/(tabs)');
          }
        }}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          className="px-6 py-8"
        >
          {/* Icon & Subtitle Header */}
          <View className="items-center mb-8">
            <View className="mb-3">
              <UberTileIcon name="shield" size={60} />
            </View>
            <Text className="text-sm text-muted text-center px-4">
              {step === 1
                ? 'Xác minh số điện thoại chính chủ để đảm bảo an toàn và liên lạc thuận tiện trong mọi chuyến đi.'
                : `Mã OTP 6 chữ số đã được gửi qua SMS tới số ${phoneNumber.trim()}`}
            </Text>
          </View>

          {/* Global Error Banner */}
          {currentError && (
            <View className="flex-row items-center bg-danger-soft border border-danger rounded-xl p-3 mb-6">
              <Icon icon={CircleAlert} size="md" tone="danger" />
              <Text className="text-xs text-danger ml-2 flex-1">{currentError}</Text>
            </View>
          )}

          {/* Global Success Banner */}
          {successMessage && (
            <View className="flex-row items-center bg-primary-soft border border-primary-border rounded-xl p-3 mb-6">
              <Icon icon={CircleCheck} size="md" tone="primary" />
              <Text className="text-xs text-primary ml-2 flex-1">{successMessage}</Text>
            </View>
          )}

          {step === 1 ? (
            /* Step 1: Input Phone Number */
            <View>
              <View className="mb-6">
                <Text className="text-xs font-semibold text-ink mb-1.5 ml-1">
                  Số điện thoại di động
                </Text>
                <View className="flex-row items-center bg-surface border border-border rounded-xl px-3.5 min-h-[48px] focus:border-primary">
                  <Icon icon={Phone} size="sm" tone="subtle" />
                  <TextInput
                    value={phoneNumber}
                    onChangeText={(text) => {
                      setPhoneNumber(text);
                      if (localError) setLocalError(null);
                    }}
                    placeholder="0912345678"
                    placeholderTextColor={colors.textSubtle}
                    keyboardType="phone-pad"
                    autoFocus
                    className="ml-2.5 flex-1 text-[15px] text-ink"
                  />
                </View>
                <Text className="text-[11px] text-muted mt-1.5 ml-1">
                  Đầu số hợp lệ: 03x, 05x, 07x, 08x, 09x (hoặc +84)
                </Text>
              </View>

              <Button onPress={handleSendOtp} loading={isSendingOtp} size="lg">
                Gửi mã xác thực qua SMS
              </Button>
            </View>
          ) : (
            /* Step 2: Input 6-digit OTP */
            <View>
              <View className="mb-6">
                <Text className="text-xs font-semibold text-ink mb-3 text-center">
                  Mã xác thực 6 chữ số
                </Text>
                <OtpInput
                  value={otpCode}
                  onChangeText={(text) => {
                    setOtpCode(text);
                    if (localError) setLocalError(null);
                  }}
                  hasError={!!localError}
                />
              </View>

              {/* Resend OTP button with cooldown */}
              <View className="items-center mb-6">
                <TouchableOpacity
                  onPress={handleResendOtp}
                  disabled={cooldown > 0 || isSendingOtp}
                  className="flex-row items-center py-2 px-3"
                >
                  <Icon
                    icon={RefreshCw}
                    size="xs"
                    tone={cooldown > 0 ? 'subtle' : 'primary'}
                    style={{ marginRight: 6 }}
                  />
                  <Text
                    className={`text-xs font-medium ${
                      cooldown > 0 ? 'text-muted' : 'text-primary underline'
                    }`}
                  >
                    {cooldown > 0 ? `Gửi lại mã sau ${cooldown}s` : 'Không nhận được mã? Gửi lại'}
                  </Text>
                </TouchableOpacity>
              </View>

              <Button
                onPress={handleVerifyOtp}
                loading={isVerifying}
                disabled={otpCode.length !== 6}
                size="lg"
              >
                Xác nhận
              </Button>

              <TouchableOpacity
                onPress={() => {
                  setStep(1);
                  clearMessages();
                  setLocalError(null);
                }}
                className="mt-4 py-2 items-center"
              >
                <Text className="text-xs text-muted">Đổi số điện thoại khác</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
