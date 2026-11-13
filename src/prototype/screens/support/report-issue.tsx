// SRS #32 Report an Issue — category, description, evidence (UC-25).
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ImagePlus } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { ProtoScreen } from '../../kit/layout';
import { Button, Card, Chip, Field, KeyValue } from '../../kit/primitives';
import { useGo } from '../../navigation';

const CATEGORIES = ['An toàn', 'Thái độ', 'Chi phí', 'Tài xế không đến', 'Đồ thất lạc', 'Khác'];

export function ReportIssueScreen() {
  const go = useGo();
  const [category, setCategory] = useState(CATEGORIES[0]);
  return (
    <ProtoScreen
      title="Báo cáo sự cố"
      background="bg-white"
      footer={<Button label="Gửi báo cáo" onPress={() => go('booking-detail', 'replace')} />}
    >
      <Card className="bg-gray-50 border-gray-50 mb-4">
        <KeyValue label="Chuyến" value="Thủ Đức → Q1 · 13/11" />
        <KeyValue label="Người liên quan" value="Nguyễn Minh Khoa" />
      </Card>
      <Text className="text-sm font-medium text-ink mb-2">Loại sự cố</Text>
      <View className="flex-row flex-wrap mb-2">
        {CATEGORIES.map((item) => (
          <Chip
            key={item}
            label={item}
            selected={category === item}
            onPress={() => setCategory(item)}
          />
        ))}
      </View>
      <Field label="Mô tả chi tiết" multiline maxLength={1000} placeholder="Chuyện gì đã xảy ra?" />
      <Text className="text-sm font-medium text-ink mb-2">Bằng chứng (tối đa 5 ảnh)</Text>
      <Pressable
        accessibilityRole="button"
        className="w-24 h-24 rounded-2xl border-2 border-dashed border-gray-300 items-center justify-center"
      >
        <ImagePlus size={24} color={colors.textMuted} />
        <Text className="text-xs text-muted mt-1">Thêm ảnh</Text>
      </Pressable>
      <Text className="text-xs text-muted mt-4">
        Báo cáo trong 24 giờ sau chuyến sẽ tạm giữ khoản thanh toán cho tài xế đến khi được xử lý.
      </Text>
    </ProtoScreen>
  );
}
