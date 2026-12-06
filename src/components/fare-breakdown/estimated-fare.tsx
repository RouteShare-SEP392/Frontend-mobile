import { Text } from 'react-native';
import { FareDetailsDisclosure, FareLine } from './fare-card';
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
  const total = moneyLabel(payable);
  const label = seats ? `Tổng dự kiến · ${seats} ghế` : 'Tổng dự kiến';

  if (compact || !details || payable == null) {
    return <FareLine label={label} value={total} strong />;
  }

  const discount = Number(details.discountAmount);
  const adjustment = Number(details.roundingAdjustment);
  return (
    <FareDetailsDisclosure label={label} amount={total} heading="Chi tiết giá dự kiến" highlighted>
      <FareLine label="Phần chia chi phí" value={moneyLabel(details.baseAmount)} />
      <FareLine label="Phí nền tảng" value={moneyLabel(details.platformFee)} />
      {discount > 0 && (
        <FareLine
          label={discountPercent ? `Ưu đãi khách quen (${discountPercent}%)` : 'Ưu đãi khách quen'}
          value={`−${moneyLabel(details.discountAmount)}`}
        />
      )}
      {Number.isFinite(adjustment) && adjustment !== 0 && (
        <FareLine
          label="Làm tròn"
          value={`${adjustment > 0 ? '+' : ''}${moneyLabel(details.roundingAdjustment, true)}`}
        />
      )}
      <FareLine label="Tổng dự kiến" value={total} strong />
      <Text className="mt-2 text-sm text-muted">
        Giá dự kiến dựa trên chặng đi và số ghế đã chọn. Chi phí thực tế được chốt khi trả khách.
      </Text>
    </FareDetailsDisclosure>
  );
}
