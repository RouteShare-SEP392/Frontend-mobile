import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronDown, ChevronUp } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import { FareLine } from './fare-card';
import { moneyLabel } from '@/lib/fare-breakdown';
import type { EstimatedFareDetails } from '@/types/trip-result';

export function EstimatedFare({
  payable,
  details,
  seats,
  discountPercent,
  compact = false,
}: {
  payable?: string | null;
  details?: EstimatedFareDetails | null;
  seats?: number | null;
  discountPercent?: number | null;
  compact?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const total = moneyLabel(payable);
  const label = seats ? `Tổng dự kiến · ${seats} ghế` : 'Tổng dự kiến';

  if (compact || !details || payable == null) {
    return <FareLine label={label} value={total} strong />;
  }

  const discount = Number(details.discountAmount);
  return (
    <View className="mb-3 overflow-hidden rounded-2xl border border-primary-border bg-primary-soft">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${total}, Chi tiết giá dự kiến`}
        accessibilityState={{ expanded }}
        onPress={() => setExpanded((value) => !value)}
        className="min-h-11 flex-row items-center gap-3 px-4 py-3 active:bg-primary-border"
      >
        <Text className="min-w-0 flex-1 text-sm font-semibold text-ink">{label}</Text>
        <Text className="shrink text-right text-base font-bold text-primary">{total}</Text>
        <Icon icon={expanded ? ChevronUp : ChevronDown} size="sm" tone="muted" />
      </Pressable>
      {expanded && (
        <View className="border-t border-primary-border px-4 pb-3 pt-2">
          <FareLine label="Phần chia chi phí" value={moneyLabel(details.baseAmount)} />
          <FareLine label="Phí nền tảng" value={moneyLabel(details.platformFee)} />
          {discount > 0 && (
            <FareLine
              label={
                discountPercent ? `Ưu đãi khách quen (${discountPercent}%)` : 'Ưu đãi khách quen'
              }
              value={`−${moneyLabel(details.discountAmount)}`}
            />
          )}
          <Text className="mt-2 text-sm text-muted">
            Giá dự kiến dựa trên chặng đi và số ghế đã chọn. Chi phí thực tế được chốt khi trả
            khách.
          </Text>
        </View>
      )}
    </View>
  );
}
