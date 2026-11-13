// SRS #23 Driver Registration — status of each document; submit / resubmit (3.2.5).
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Car, FileText, IdCard } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { ProtoScreen } from '../../kit/layout';
import { Badge, Card, SectionTitle } from '../../kit/primitives';
import { useGo } from '../../navigation';

const DOCS = [
  {
    title: 'CCCD / Căn cước',
    Icon: IdCard,
    status: 'Đã duyệt',
    tone: 'success' as const,
    action: 'Xem',
  },
  {
    title: 'Giấy phép lái xe',
    Icon: FileText,
    status: 'Bị từ chối',
    tone: 'danger' as const,
    action: 'Nộp lại',
    reason: 'Ảnh mặt sau bị mờ, không đọc được hạng bằng.',
  },
  {
    title: 'Cà-vẹt xe',
    Icon: Car,
    status: 'Chưa nộp',
    tone: 'neutral' as const,
    action: 'Nộp ngay',
  },
];

export function DriverRegistrationScreen() {
  const go = useGo();
  return (
    <ProtoScreen title="Hồ sơ tài xế">
      <Card className="bg-amber-50 border-amber-100">
        <Text className="text-sm font-bold text-amber-700">
          Đang chờ duyệt · 1/3 giấy tờ hợp lệ
        </Text>
        <Text className="text-sm text-ink mt-1">
          Quyền tài xế chỉ được cấp sau khi quản trị viên duyệt đủ CCCD, bằng lái và cà-vẹt.
        </Text>
      </Card>
      <SectionTitle title="Giấy tờ" />
      {DOCS.map((doc) => (
        <Card key={doc.title} className="mb-2">
          <View className="flex-row items-center">
            <View className="w-10 h-10 rounded-xl bg-brand-50 items-center justify-center">
              <doc.Icon size={20} color={colors.primary} />
            </View>
            <View className="flex-1 ml-3">
              <Text className="text-[15px] font-semibold text-ink">{doc.title}</Text>
              <Badge label={doc.status} tone={doc.tone} />
            </View>
            <Pressable
              onPress={() => go('driver-document-form')}
              className="min-h-[44px] justify-center px-2"
            >
              <Text className="text-sm font-semibold text-brand-700">{doc.action}</Text>
            </Pressable>
          </View>
          {doc.reason ? (
            <Text className="text-xs text-red-600 mt-2">Lý do: {doc.reason}</Text>
          ) : null}
        </Card>
      ))}
      <Pressable
        onPress={() => go('driver-document-form')}
        className="items-center min-h-[44px] justify-center mt-2"
      >
        <Text className="text-sm font-semibold text-brand-700">Sửa thông tin giới thiệu</Text>
      </Pressable>
    </ProtoScreen>
  );
}
