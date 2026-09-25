import React from 'react';
import { Text } from 'react-native';
import { BookingStatus } from '@/types';

const STATUS: Record<BookingStatus, { label: string; className: string }> = {
  [BookingStatus.PENDING]: { label: 'Chờ tài xế duyệt', className: 'bg-amber-50 text-amber-700' },
  [BookingStatus.CONFIRMED]: { label: 'Đã xác nhận', className: 'bg-emerald-50 text-emerald-700' },
  [BookingStatus.COMPLETED]: { label: 'Hoàn thành', className: 'bg-blue-50 text-blue-700' },
  [BookingStatus.CANCELLED]: { label: 'Đã hủy', className: 'bg-gray-100 text-gray-600' },
  [BookingStatus.REJECTED]: { label: 'Bị từ chối', className: 'bg-red-50 text-red-600' },
  [BookingStatus.EXPIRED]: { label: 'Hết hạn', className: 'bg-gray-100 text-gray-600' },
};

interface Props {
  status: BookingStatus;
}

export function BookingStatusBadge({ status }: Props) {
  const { label, className } = STATUS[status];
  return (
    <Text className={`text-[11px] font-bold px-2 py-0.5 rounded-full overflow-hidden ${className}`}>
      {label}
    </Text>
  );
}
