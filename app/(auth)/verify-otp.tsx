import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSignUp } from '@clerk/clerk-expo';
import { ShieldCheck, AlertCircle, X } from 'lucide-react-native';
import { translateClerkError } from '@/lib/clerk-error-translator';

export default function VerifyOtpScreen() {
  const router = useRouter();
  const { signUp, setActive, isLoaded } = useSignUp();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const onVerify = async () => {
    if (!isLoaded || !signUp) return;

    setLoading(true);
    setErrorMessage(null);

    try {
      const completeSignUp = await signUp.attemptEmailAddressVerification({
        code: code.trim(),
      });

      if (completeSignUp.status === 'complete') {
        await setActive({ session: completeSignUp.createdSessionId });
        router.replace('/(tabs)');
      } else {
        setErrorMessage('Xác thực chưa hoàn tất. Vui lòng thử lại.');
      }
    } catch (err: any) {
      setErrorMessage(
        translateClerkError(err, 'Mã xác thực không đúng hoặc đã hết hạn.')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-white px-6 justify-center"
    >
      <View className="items-center mb-8">
        <View className="w-16 h-16 rounded-2xl bg-emerald-100 items-center justify-center mb-4">
          <ShieldCheck size={36} color="#10b981" />
        </View>
        <Text className="text-2xl font-bold text-gray-900">
          Nhập mã xác thực
        </Text>
        <Text className="text-sm text-gray-500 mt-2 text-center">
          Vui lòng nhập mã OTP đã được gửi đến số điện thoại hoặc email của bạn.
        </Text>
      </View>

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

      <View className="mb-6">
        <TextInput
          value={code}
          onChangeText={setCode}
          placeholder="Nhập mã OTP"
          placeholderTextColor="#9ca3af"
          keyboardType="numeric"
          className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 text-center text-xl font-bold text-gray-900 tracking-widest"
        />
      </View>

      <TouchableOpacity
        onPress={onVerify}
        disabled={loading || !code}
        className={`rounded-xl py-3.5 items-center justify-center ${
          loading || !code ? 'bg-emerald-300' : 'bg-emerald-500 active:bg-emerald-600'
        }`}
      >
        {loading ? (
          <ActivityIndicator color="#ffffff" size="small" />
        ) : (
          <Text className="text-white font-bold text-base">Xác nhận</Text>
        )}
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}
