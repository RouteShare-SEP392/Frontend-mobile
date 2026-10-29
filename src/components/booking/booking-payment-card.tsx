import React from 'react';
import { Pressable, Text, View } from 'react-native';
import type { BookingApi } from '@/types/booking-api';
import { formatVnd } from '@/lib/cost-estimate';

export type PaymentBooking = Pick<
  BookingApi,
  | 'id'
  | 'fareStatus'
  | 'totalAmount'
  | 'collectionState'
  | 'supportsDropoffSettlement'
  | 'receiptConfirmedAt'
>;
export function BookingPaymentCard({
  booking,
  isOwnerDriver,
  onReceived,
  onReportUnpaid,
  pending = false,
  error,
}: {
  booking: PaymentBooking;
  isOwnerDriver: boolean;
  onReceived?: () => Promise<unknown>;
  onReportUnpaid?: () => Promise<unknown>;
  pending?: boolean;
  error?: string | null;
}) {
  if (booking.fareStatus !== 'FINALIZED' || booking.totalAmount == null) return null;
  const amount = Number(booking.totalAmount);
  if (!Number.isFinite(amount)) return null;
  const free = booking.collectionState === 'NOT_REQUIRED' || amount === 0;
  const received = booking.collectionState === 'RECEIVED';
  return (
    <View className="bg-white rounded-2xl p-4 mt-3 border border-gray-100">
      <Text className="text-sm text-muted">{isOwnerDriver ? 'Khách trả' : 'Cần trả'}</Text>
      <Text className="text-xl font-bold text-ink mt-1">{formatVnd(amount)}</Text>
      <View className="flex-row items-center flex-wrap gap-3 mt-2">
        <Text className="font-semibold text-ink">
          {free
            ? 'Không cần thanh toán'
            : received
              ? isOwnerDriver
                ? 'Đã thu'
                : 'Đã thanh toán'
              : isOwnerDriver
                ? 'Chưa thu'
                : 'Chưa thanh toán'}
        </Text>
        {isOwnerDriver && !free && !received && onReceived && booking.supportsDropoffSettlement && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Đã thanh toán"
            disabled={pending}
            onPress={() => void onReceived().catch(() => {})}
            className="min-h-11 justify-center rounded-xl px-4 bg-brand-700"
          >
            <Text className="text-white font-semibold">
              {pending ? 'Đang lưu…' : 'Đã thanh toán'}
            </Text>
          </Pressable>
        )}
      </View>
      {isOwnerDriver && !free && !received && onReportUnpaid && (
        <Pressable
          accessibilityRole="button"
          disabled={pending}
          onPress={() => void onReportUnpaid().catch(() => {})}
          className="min-h-11 justify-center"
        >
          <Text className="text-muted text-sm">Báo chưa thanh toán</Text>
        </Pressable>
      )}
      {!!error && (
        <Text accessibilityRole="alert" className="text-red-700 mt-2">
          {error}
        </Text>
      )}
    </View>
  );
}
