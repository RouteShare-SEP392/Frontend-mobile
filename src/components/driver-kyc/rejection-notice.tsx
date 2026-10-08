import React from 'react';
import { View, Text } from 'react-native';
import { AlertCircle } from 'lucide-react-native';
import { colors } from '@/theme/colors';

export function RejectionNotice({ reason }: { reason?: string | null }) {
  return (
    <View className="bg-red-50 p-3 rounded-xl border border-red-100 flex-row items-start">
      <AlertCircle size={15} color={colors.danger} />
      <View className="ml-2 flex-1">
        <Text className="text-xs font-bold text-red-800">Lý do bị từ chối</Text>
        <Text className="text-xs text-red-600 mt-0.5">
          {reason || 'Giấy tờ chưa hợp lệ. Vui lòng chụp lại rõ nét và nộp lại.'}
        </Text>
      </View>
    </View>
  );
}
