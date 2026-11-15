// SRS #23 Driver Registration — status of each document; submit / resubmit (3.2.5).
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Car, FileText, IdCard } from '@/prototype/icon-styles/solid-icons';
import { Icon } from '@/components/ui/icon';

import { ProtoScreen } from '../../kit/layout';
import { Badge, Card, SectionTitle } from '../../kit/primitives';
import { useGo } from '../../navigation';

const DOCS = [
  {
    title: 'CCCD / Căn cước',
    icon: IdCard,
    status: 'Đã duyệt',
    tone: 'success' as const,
    action: 'Xem',
  },
  {
    title: 'Giấy phép lái xe',
    icon: FileText,
    status: 'Bị từ chối',
    tone: 'danger' as const,
    action: 'Nộp lại',
    reason: 'Ảnh mặt sau bị mờ, không đọc được hạng bằng.',
  },
  {
    title: 'Cà-vẹt xe',
    icon: Car,
    status: 'Chưa nộp',
    tone: 'neutral' as const,
    action: 'Nộp ngay',
  },
];

export function DriverRegistrationScreen() {
  const go = useGo();
  return (
    <ProtoScreen title="Hồ sơ tài xế">
      <Card className="bg-warning-soft border-warning-soft">
        <Text className="text-sm font-bold text-warning-strong">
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
            <View className="w-10 h-10 rounded-xl bg-primary-soft items-center justify-center">
              <Icon icon={doc.icon} size="md" tone="primary" />
            </View>
            <View className="flex-1 ml-3">
              <Text className="text-[15px] font-semibold text-ink">{doc.title}</Text>
              <Badge label={doc.status} tone={doc.tone} />
            </View>
            <Pressable
              onPress={() => go('driver-document-form')}
              className="min-h-[44px] justify-center px-2"
            >
              <Text className="text-sm font-semibold text-primary">{doc.action}</Text>
            </Pressable>
          </View>
          {doc.reason ? (
            <Text className="text-xs text-danger-strong mt-2">Lý do: {doc.reason}</Text>
          ) : null}
        </Card>
      ))}
      <Pressable
        onPress={() => go('driver-document-form')}
        className="items-center min-h-[44px] justify-center mt-2"
      >
        <Text className="text-sm font-semibold text-primary">Sửa thông tin giới thiệu</Text>
      </Pressable>
    </ProtoScreen>
  );
}
