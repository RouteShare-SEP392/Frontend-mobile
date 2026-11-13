// B1 Google Onboarding — first-time Google users complete their profile (3.2.2 AF-1).
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { ProtoScreen } from '../../kit/layout';
import { Avatar, Chip, Field } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { useGo } from '../../navigation';

export function GoogleOnboardingScreen() {
  const go = useGo();
  const [gender, setGender] = useState('Nam');
  return (
    <ProtoScreen title="Hoàn tất hồ sơ" background="bg-surface">
      <View className="flex-row items-center bg-primary-soft rounded-2xl p-4 mb-6">
        <Avatar name="Trần Công Tâm" />
        <View className="ml-3 flex-1">
          <Text className="text-sm font-semibold text-ink">Đã kết nối Google</Text>
          <Text className="text-xs text-muted">tam.tc@example.com</Text>
        </View>
      </View>
      <Field label="Họ và tên" defaultValue="Trần Công Tâm" />
      <Text className="text-sm font-medium text-ink mb-2">Giới tính</Text>
      <View className="flex-row mb-4">
        {['Nam', 'Nữ', 'Khác'].map((option) => (
          <Chip
            key={option}
            label={option}
            selected={gender === option}
            onPress={() => setGender(option)}
          />
        ))}
      </View>
      <Field label="Ngày sinh" placeholder="dd/mm/yyyy" />
      <Text className="text-xs text-muted mb-6">
        Giới tính không đổi được sau chuyến đi đầu tiên vì tài xế có thể giới hạn hành khách cùng
        giới.
      </Text>
      <Button onPress={() => go('home', 'replace')}>Bắt đầu sử dụng</Button>
    </ProtoScreen>
  );
}
