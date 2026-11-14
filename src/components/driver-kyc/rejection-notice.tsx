import React from 'react';
import { View, Text } from 'react-native';
import { CircleAlert } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';

export function RejectionNotice({ reason }: { reason?: string | null }) {
  return (
    <View className="bg-danger-soft p-3 rounded-xl border border-danger flex-row items-start">
      <Icon icon={CircleAlert} size="sm" tone="danger" />
      <View className="ml-2 flex-1">
        <Text className="text-xs font-bold text-danger">Lý do bị từ chối</Text>
        <Text className="text-xs text-danger mt-0.5">
          {reason || 'Giấy tờ chưa hợp lệ. Vui lòng chụp lại rõ nét và nộp lại.'}
        </Text>
      </View>
    </View>
  );
}
