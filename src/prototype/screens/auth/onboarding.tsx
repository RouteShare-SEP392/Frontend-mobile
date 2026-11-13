// SRS #1 Onboarding — first screen for guests.
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Car, Route, Wallet } from 'lucide-react-native';
import { RouteShareLogo } from '@/components/icons/routeshare-logo';
import { colors } from '@/theme/colors';
import { ProtoScreen } from '../../kit/layout';
import { Button } from '../../kit/primitives';
import { useGo } from '../../navigation';

const SLIDES = [
  {
    Icon: Route,
    title: 'Đi chung chuyến có sẵn',
    body: 'Ghép với tài xế đang đi cùng hướng, không phải gọi xe dịch vụ.',
  },
  {
    Icon: Wallet,
    title: 'Chỉ trả cho chặng bạn đi',
    body: 'Chi phí được chia theo từng đoạn đường và số người đi cùng.',
  },
  {
    Icon: Car,
    title: 'Có ghế trống? Chia sẻ chi phí',
    body: 'Tài xế đăng chuyến, duyệt hành khách và nhận phần chi phí chia sẻ.',
  },
];

export function OnboardingScreen() {
  const go = useGo();
  const [index, setIndex] = useState(0);
  const slide = SLIDES[index];
  const last = index === SLIDES.length - 1;

  return (
    <ProtoScreen bare background="bg-white">
      <View className="items-center mt-6">
        <RouteShareLogo size={56} />
      </View>
      <View className="items-center mt-16 px-4">
        <View className="w-40 h-40 rounded-full bg-brand-50 items-center justify-center">
          <slide.Icon size={72} color={colors.primary} />
        </View>
        <Text className="text-2xl font-bold text-ink text-center mt-10">{slide.title}</Text>
        <Text className="text-base text-muted text-center mt-3 leading-6">{slide.body}</Text>
      </View>
      <View className="flex-row justify-center mt-8">
        {SLIDES.map((item, i) => (
          <View
            key={item.title}
            className={`h-2 rounded-full mx-1 ${i === index ? 'w-6 bg-brand-700' : 'w-2 bg-gray-200'}`}
          />
        ))}
      </View>
      <View className="mt-12">
        {last ? (
          <>
            <Button label="Đăng ký ngay" onPress={() => go('sign-up')} />
            <Button
              label="Tôi đã có tài khoản"
              variant="ghost"
              className="mt-3"
              onPress={() => go('login')}
            />
          </>
        ) : (
          <>
            <Button label="Tiếp tục" onPress={() => setIndex(index + 1)} />
            <Button
              label="Bỏ qua"
              variant="ghost"
              className="mt-3"
              onPress={() => setIndex(SLIDES.length - 1)}
            />
          </>
        )}
      </View>
    </ProtoScreen>
  );
}
