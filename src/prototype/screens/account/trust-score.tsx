// B13 Trust Score — score, factors, ratings excluded while a case is open (UC-29, 3.2.31).
import React from 'react';
import { Text, View } from 'react-native';
import { ProtoScreen } from '../../kit/layout';
import { Badge, Card, SectionTitle, Stars } from '../../kit/primitives';
import { ME } from '../../mock/data';

const FACTORS = [
  { label: 'Đánh giá trung bình', value: '4,8 ★', effect: '+', tone: 'success' as const },
  { label: 'Chuyến hoàn thành', value: '36', effect: '+', tone: 'success' as const },
  { label: 'Hủy trễ (90 ngày)', value: '1', effect: '−', tone: 'danger' as const },
  { label: 'Vắng mặt', value: '0', effect: '·', tone: 'neutral' as const },
];

const RATINGS = [
  { name: 'Nguyễn Minh Khoa', stars: 5, text: 'Đúng giờ, lịch sự.', counted: true },
  { name: 'Trần Thu Hà', stars: 2, text: 'Đến điểm đón trễ 7 phút.', counted: false },
];

export function TrustScoreScreen() {
  return (
    <ProtoScreen title="Trust Score">
      <Card className="items-center py-6">
        <View className="w-36 h-36 rounded-full border-[12px] border-brand-700 items-center justify-center">
          <Text className="text-4xl font-bold text-ink">{ME.trustScore}</Text>
          <Text className="text-xs text-muted">/ 100</Text>
        </View>
        <Badge label="Đáng tin cậy" tone="success" />
        <Text className="text-xs text-muted text-center mt-3 px-4">
          Điểm được tính lại mỗi đêm. Người dùng mới (dưới 3 đánh giá) bắt đầu từ 70.
        </Text>
      </Card>

      <SectionTitle title="Yếu tố ảnh hưởng" />
      <Card>
        {FACTORS.map((factor) => (
          <View key={factor.label} className="flex-row items-center py-2">
            <Text className="flex-1 text-sm text-ink">{factor.label}</Text>
            <Text className="text-sm font-semibold text-ink mr-3">{factor.value}</Text>
            <Badge label={factor.effect} tone={factor.tone} />
          </View>
        ))}
      </Card>

      <SectionTitle title="Đánh giá nhận được" />
      {RATINGS.map((rating) => (
        <Card key={rating.name} className="mb-2">
          <View className="flex-row justify-between items-center">
            <Text className="text-sm font-semibold text-ink">{rating.name}</Text>
            <Stars value={rating.stars} size={12} />
          </View>
          <Text className="text-sm text-muted mt-1">{rating.text}</Text>
          {rating.counted ? null : (
            <View className="mt-2">
              <Badge label="Chưa tính · đang có khiếu nại mở" tone="warning" />
            </View>
          )}
        </Card>
      ))}
    </ProtoScreen>
  );
}
