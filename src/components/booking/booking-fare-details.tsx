import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { FareLine } from '@/components/fare-breakdown/fare-card';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Badge } from '@/components/ui/primitives';
import { UberGlyph } from '@/components/ui/uber-glyph';
import { bookingFare, collectionLabel, historyTime } from '@/lib/fare-breakdown';
import type { BookingApi } from '@/types/booking-api';

const fareFormatter = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 20 });

function recordedFare(value?: string | null) {
  const amount = value?.trim() ? Number(value) : NaN;
  return Number.isFinite(amount) && amount >= 0
    ? `${fareFormatter.format(amount)} đ`
    : 'Chưa có dữ liệu';
}

export function BookingFareDetails({ booking }: { booking: BookingApi }) {
  const [open, setOpen] = useState(false);
  const fare = bookingFare(booking);
  const amount = recordedFare(fare.amount);
  const status = collectionLabel(booking, false);
  const paid = status === 'Đã thanh toán';
  const receiptTime = booking.receiptConfirmedAt
    ? historyTime(booking.receiptConfirmedAt)
    : undefined;
  const close = () => setOpen(false);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Xem chi tiết thanh toán, ${amount}`}
        onPress={() => setOpen(true)}
        className="mb-3 min-h-11 flex-row items-center gap-3 rounded-2xl border border-border bg-surface px-4 py-3 active:bg-surface-muted"
      >
        <UberGlyph name="wallet" size={24} tone="muted" />
        <View className="min-w-0 flex-1">
          <Text className="text-sm font-semibold text-ink">
            {fare.finalized || fare.amount == null ? 'Tổng tiền' : 'Tạm tính'}
          </Text>
          {fare.finalized ? <Text className="text-xs text-muted">{status}</Text> : null}
        </View>
        <Text className="text-right text-base font-bold text-ink">{amount}</Text>
        <Icon icon={ChevronRight} size="sm" tone="muted" />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
        <View className="flex-1 justify-center bg-ink/40 px-5 py-12">
          <View className="max-h-full rounded-2xl bg-surface p-4">
            <View className="mb-3 flex-row flex-wrap items-center justify-between gap-2">
              <Text accessibilityRole="header" className="text-lg font-bold text-ink">
                Chi tiết thanh toán
              </Text>
              {paid ? <Badge label={status} tone="success" variant="outline" icon /> : null}
            </View>
            <ScrollView bounces={false}>
              <Text className="text-sm font-semibold text-ink">Diễn biến giá</Text>
              <FareLine
                label="Tạm tính lúc đặt"
                detail={booking.requestedAt ? historyTime(booking.requestedAt) : undefined}
                value={recordedFare(booking.estimatedTotalAmount)}
              />
              <FareLine
                label="Tổng tiền đã chốt"
                value={recordedFare(fare.finalized ? fare.amount : null)}
                strong
              />
              <View className="my-3 h-px bg-border" />
              <View className="flex-row items-center gap-3">
                <UberGlyph name="wallet" size={22} tone="muted" />
                <View className="flex-1">
                  <Text className="text-sm font-semibold text-ink">Phương thức thanh toán</Text>
                  <Text className="text-sm text-muted">Chưa ghi nhận phương thức</Text>
                </View>
              </View>
              {paid ? (
                receiptTime ? (
                  <FareLine label="Xác nhận thu" value={receiptTime} />
                ) : null
              ) : (
                <FareLine label="Trạng thái" detail={receiptTime} value={status} />
              )}
            </ScrollView>
            <View className="mt-3">
              <Button variant="secondary" onPress={close} fullWidth>
                Đóng
              </Button>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}
