import React from 'react';
import { View, Text } from 'react-native';
import { CheckCircle2, Clock, XCircle } from 'lucide-react-native';
import type { VerificationStatus } from '@/graphql/queries/driver.queries';
import { colors } from '@/theme/colors';

export const VERIFICATION_STATUS_LABEL: Record<VerificationStatus, string> = {
  NOT_SUBMITTED: 'Chưa nộp',
  PENDING: 'Chờ duyệt',
  APPROVED: 'Đã duyệt',
  REJECTED: 'Bị từ chối',
};

export function KycStatusBadge({ status }: { status: VerificationStatus }) {
  const label = VERIFICATION_STATUS_LABEL[status];

  switch (status) {
    case 'APPROVED':
      return (
        <View className="flex-row items-center bg-brand-50 px-2.5 py-1 rounded-full border border-brand-200">
          <CheckCircle2 size={12} color={colors.primary} />
          <Text className="text-brand-700 text-[11px] font-bold ml-1">{label}</Text>
        </View>
      );
    case 'PENDING':
      return (
        <View className="flex-row items-center bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
          <Clock size={12} color={colors.warning} />
          <Text className="text-amber-700 text-[11px] font-bold ml-1">{label}</Text>
        </View>
      );
    case 'REJECTED':
      return (
        <View className="flex-row items-center bg-red-50 px-2.5 py-1 rounded-full border border-red-200">
          <XCircle size={12} color={colors.danger} />
          <Text className="text-red-700 text-[11px] font-bold ml-1">{label}</Text>
        </View>
      );
    default:
      return (
        <View className="bg-gray-100 px-2.5 py-1 rounded-full">
          <Text className="text-muted text-[11px] font-semibold">{label}</Text>
        </View>
      );
  }
}
