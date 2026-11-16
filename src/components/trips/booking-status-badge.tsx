import React from 'react';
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
}

export function BookingStatusBadge({ status }: Props) {
  const { label, tone } = STATUS[status];
  return <Badge label={label} tone={tone} variant="outline" />;
}
