import React from 'react';
import { View, Text } from 'react-native';
import { CircleCheck, Clock, CircleX } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';
import type { VerificationStatus } from '@/graphql/queries/driver.queries';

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
        <View className="flex-row items-center bg-primary-soft px-2.5 py-1 rounded-full border border-primary-border">
          <Icon icon={CircleCheck} size="xs" tone="primary" />
          <Text className="text-primary text-[11px] font-bold ml-1">{label}</Text>
        </View>
      );
    case 'PENDING':
      return (
        <View className="flex-row items-center bg-warning-soft px-2.5 py-1 rounded-full border border-warning">
          <Icon icon={Clock} size="xs" tone="warning" />
          <Text className="text-warning-text text-[11px] font-bold ml-1">{label}</Text>
        </View>
      );
    case 'REJECTED':
      return (
        <View className="flex-row items-center bg-danger-soft px-2.5 py-1 rounded-full border border-danger">
          <Icon icon={CircleX} size="xs" tone="danger" />
          <Text className="text-danger text-[11px] font-bold ml-1">{label}</Text>
        </View>
      );
    default:
      return (
        <View className="bg-surface-muted px-2.5 py-1 rounded-full">
          <Text className="text-muted text-[11px] font-semibold">{label}</Text>
        </View>
      );
  }
}
