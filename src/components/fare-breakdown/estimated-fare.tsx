import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronDown, ChevronUp, CircleAlert } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import { FareLine } from './fare-card';
import { moneyLabel } from '@/lib/fare-breakdown';
import type { EstimatedFareDetails } from '@/types/trip-result';

function estimatedComponentLabel(value: string) {
  const amount = Number(value);
  if (!value.trim() || !Number.isFinite(amount) || amount < 0) return moneyLabel(value);
  return moneyLabel(String(Math.round(amount)));
}

export function EstimatedFare({
  payable,
  details,
  seats,
  discountPercent,
  compact = false,
  bookingDetail = false,
}: {
  payable?: string | null;
  details?: Pick<
    EstimatedFareDetails,
    'baseAmount' | 'platformFee' | 'platformFeePercent' | 'discountAmount' | 'pickupSurchargeVnd'
  > | null;
  seats?: number | null;
  discountPercent?: number | null;
  compact?: boolean;
  bookingDetail?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const [showNote, setShowNote] = useState(false);
  const total = moneyLabel(payable);
  const title = bookingDetail ? 'Tổng tiền dự kiến' : 'Tổng dự kiến';
  const label = seats ? `${title} · ${seats} ghế` : title;

  if (compact || (!details && !bookingDetail) || payable == null) {
    return <FareLine label={label} value={total} strong />;
  }

  const feePercent = details?.platformFeePercent?.trim();
  const feeLabel =
    feePercent && Number.isFinite(Number(feePercent))
      ? `Phí nền tảng (${Number(feePercent).toLocaleString('vi-VN')}%)`
      : 'Phí nền tảng';
  const discount = Number(details?.discountAmount);
  return (
    <View className="mb-3 overflow-hidden rounded-2xl border border-primary-border bg-primary-soft">
      <View className="flex-row items-center px-4">
        {!bookingDetail && (
          <View className="min-w-0 flex-1 flex-row items-center">
            <Text className="shrink text-sm font-semibold text-ink">{label}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Giải thích giá dự kiến"
              accessibilityState={{ expanded: showNote }}
              onPress={() => setShowNote((value) => !value)}
              className="h-11 w-11 items-center justify-center rounded-full active:bg-primary-border"
            >
              <Icon icon={CircleAlert} size="sm" tone="primary" />
            </Pressable>
          </View>
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label}, ${total}, Chi tiết giá dự kiến`}
          accessibilityState={{ expanded }}
          onPress={() => setExpanded((value) => !value)}
          className={`min-h-11 min-w-11 flex-row items-center justify-end gap-2 rounded-lg py-3 active:bg-primary-border ${bookingDetail ? 'flex-1' : 'shrink pl-2'}`}
        >
          {bookingDetail && (
            <Text className="min-w-0 flex-1 text-sm font-semibold text-ink">{label}</Text>
          )}
          <Text className="shrink text-right text-base font-bold text-primary">{total}</Text>
          <Icon icon={expanded ? ChevronUp : ChevronDown} size="sm" tone="muted" />
        </Pressable>
      </View>
      {!expanded && (details?.pickupSurchargeVnd ?? 0) > 0 && (
        <Text className="px-4 pb-3 text-xs text-muted">
          Đã gồm phụ phí đón khách {moneyLabel(String(details?.pickupSurchargeVnd))}
        </Text>
      )}
      {showNote && (
        <Text className="border-t border-primary-border px-4 py-3 text-sm text-muted">
          Giá dự kiến dựa trên chặng đi và số ghế đã chọn. Chi phí thực tế được chốt khi trả khách.
        </Text>
      )}
      {expanded && (
        <View className="border-t border-primary-border px-4 pb-3 pt-2">
          {details ? (
            <>
              <FareLine
                label="Phần chia chi phí"
                value={estimatedComponentLabel(details.baseAmount)}
              />
              <FareLine label={feeLabel} value={estimatedComponentLabel(details.platformFee)} />
            </>
          ) : (
            <Text className="py-2 text-sm text-muted">Đặt chỗ này chưa có bảng chi tiết giá.</Text>
          )}
          {details && discount > 0 && (
            <FareLine
              label={
                discountPercent ? `Ưu đãi khách quen (${discountPercent}%)` : 'Ưu đãi khách quen'
              }
              value={`−${estimatedComponentLabel(details.discountAmount)}`}
            />
          )}
          {(details?.pickupSurchargeVnd ?? 0) > 0 && (
            <FareLine
              label="Phụ phí đón khách"
              value={'+' + moneyLabel(String(details?.pickupSurchargeVnd))}
              valueTone="deduction"
            />
          )}
        </View>
      )}
    </View>
  );
}
