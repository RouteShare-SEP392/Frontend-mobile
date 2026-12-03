import { formatVietnamDisplayTimestamp } from '@/lib/trip-calendar';
import type { BookingApi } from '@/types/booking-api';
import { formatRecordedVnd, formatVnd } from '@/lib/cost-estimate';

export const FARE_UPDATED_NOTIFICATION_TITLE = 'Biểu phí đã cập nhật';
export function driverHistoryProceedsLabel(value?: string | null): string {
  const amount = value?.trim() ? Number(value) : NaN;
  return Number.isFinite(amount) ? formatVnd(amount) : moneyLabel(value, true);
}
export function moneyLabel(value?: string | null, allowNegative = false): string {
  if (value == null || !value.trim()) return 'Chưa có dữ liệu';
  const amount = Number(value);
  return Number.isFinite(amount) && (allowNegative || amount >= 0)
    ? formatRecordedVnd(amount)
    : 'Chưa có dữ liệu';
}

export function bookingFare(booking: BookingApi) {
  const finalized = booking.fareStatus === 'FINALIZED';
  const endedWithoutFare = ['REJECTED', 'CANCELLED', 'EXPIRED'].includes(booking.status);
  return {
    finalized,
    amount: finalized
      ? (booking.totalAmount ?? null)
      : endedWithoutFare
        ? null
        : booking.estimatedTotalAmount,
    label: finalized ? 'Chi phí cuối cùng' : endedWithoutFare ? 'Chi phí' : 'Chi phí dự kiến',
  };
}

export function collectionLabel(booking: BookingApi, driver: boolean): string {
  if (booking.fareStatus !== 'FINALIZED') return 'Chưa chốt chi phí';
  if (
    booking.collectionState === 'NOT_REQUIRED' ||
    (booking.totalAmount?.trim() && Number(booking.totalAmount) === 0)
  )
    return 'Không cần thanh toán';
  if (booking.collectionState === 'RECEIVED') return driver ? 'Đã thu' : 'Đã thanh toán';
  return booking.collectionState === 'UNCONFIRMED'
    ? driver
      ? 'Chưa thu'
      : 'Chưa xác nhận thu'
    : 'Chưa có xác nhận thu';
}

export function historyTime(value?: string | null): string {
  return value && Number.isFinite(Date.parse(value))
    ? formatVietnamDisplayTimestamp(value)
    : 'Chưa có dữ liệu';
}
