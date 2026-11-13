// SRS #3 OTP Verification — 6-digit code, 60 s resend cooldown, valid 5 minutes.
import React, { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { ProtoScreen } from '../../kit/layout';
import { Button } from '../../kit/primitives';
import { useGo } from '../../navigation';

export function OtpScreen() {
  const go = useGo();
  const [code, setCode] = useState('');
  const digits = code.padEnd(6, ' ').split('');

  return (
    <ProtoScreen title="Xác minh email" background="bg-white">
      <Text className="text-base text-ink">Nhập mã gồm 6 chữ số đã gửi tới</Text>
      <Text className="text-base font-bold text-ink mt-1">tam.tc@example.com</Text>
      <View className="flex-row justify-between mt-8">
        {digits.map((digit, index) => (
          <View
            key={index}
            className={`w-12 h-14 rounded-xl border-2 items-center justify-center ${
              index === code.length ? 'border-brand-700' : 'border-gray-200'
            }`}
          >
            <Text className="text-2xl font-bold text-ink">{digit.trim()}</Text>
          </View>
        ))}
      </View>
      <TextInput
        value={code}
        onChangeText={(text) => setCode(text.replace(/\D/g, '').slice(0, 6))}
        keyboardType="number-pad"
        accessibilityLabel="Mã OTP"
        className="absolute opacity-0"
        autoFocus
      />
      <Text className="text-sm text-muted mt-4">Mã có hiệu lực trong 5 phút.</Text>
      <Button
        label="Xác nhận & Hoàn tất"
        className="mt-8"
        disabled={code.length < 6}
        onPress={() => go('home', 'replace')}
      />
      <View className="items-center mt-6">
        <Text className="text-sm text-muted">Gửi lại mã sau 00:42</Text>
        <Pressable onPress={() => go('sign-up')} className="mt-4 min-h-[44px] justify-center">
          <Text className="text-sm font-semibold text-brand-700">Quay lại chỉnh sửa thông tin</Text>
        </Pressable>
      </View>
    </ProtoScreen>
  );
}
