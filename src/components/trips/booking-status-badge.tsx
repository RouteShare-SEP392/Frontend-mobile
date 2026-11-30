import React from 'react';
import { Text, View } from 'react-native';
import { BookingStatus } from '@/types';
import { Badge, type BadgeTone } from '@/components/ui/primitives';

const STATUS: Record<BookingStatus, { label: string; tone: BadgeTone }> = {
  [BookingStatus.PENDING]: { label: 'Chờ tài xế duyệt', tone: 'warning' },
  [BookingStatus.CONFIRMED]: { label: 'Đã xác nhận', tone: 'brand' },
  [BookingStatus.COMPLETED]: { label: 'Hoàn thành', tone: 'neutral' },
  [BookingStatus.CANCELLED]: { label: 'Đã hủy', tone: 'danger' },
  [BookingStatus.REJECTED]: { label: 'Bị từ chối', tone: 'danger' },
  [BookingStatus.EXPIRED]: { label: 'Hết hạn', tone: 'neutral' },
};

interface Props {
  status: BookingStatus;
  compact?: boolean;
  highlightCompletion?: boolean;
}

export function BookingStatusBadge({
  status,
  compact = false,
  highlightCompletion = false,
}: Props) {
  const { label, tone } = STATUS[status];
  if (compact && status === BookingStatus.CANCELLED) {
    return (
      <View accessible accessibilityLabel={label} className="shrink-0 flex-row gap-1">
        <Text className="text-sm font-semibold text-danger">Đã</Text>
        <Text className="text-sm font-semibold text-danger">hủy</Text>
      </View>
    );
  }
  if (compact) {
    return (
      <Text
        className={`text-sm font-semibold ${tone === 'danger' ? 'text-danger' : 'text-muted'}`}
        textBreakStrategy="simple"
      >
        {label}
      </Text>
    );
  }
  return (
    <Badge
      label={label}
      tone={highlightCompletion && status === BookingStatus.COMPLETED ? 'success' : tone}
      variant="outline"
    />
  );
}
