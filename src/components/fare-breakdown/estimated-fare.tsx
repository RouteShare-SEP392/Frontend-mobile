import { Text, View } from 'react-native';
import { moneyLabel } from '@/lib/fare-breakdown';
import type { EstimatedFareDetails } from '@/types/trip-result';

export function EstimatedFare({
  payable,
  details,
  seats,
  discountPercent,
  pickup,
  dropoff,
}: {
  payable?: string | null;
  details?: EstimatedFareDetails | null;
  seats?: number | null;
  discountPercent?: number | null;
  pickup?: string | null;
  dropoff?: string | null;
}) {
  const total = moneyLabel(payable);
  const discount = details && Number(details.discountAmount) > 0;
  const adjustment = details && Number(details.roundingAdjustment);
  const distance = details?.distanceMeters;
  const rate = details?.costPerKm ? moneyLabel(details.costPerKm) : null;
  const feePercent = details?.platformFeePercent?.trim() ? Number(details.platformFeePercent) : NaN;
  return (
    <View className="gap-1 rounded-xl bg-canvas px-3 py-2">
      {!!pickup && !!dropoff && (
        <>
          <Text className="text-sm text-ink">Điểm đón đã chọn: {pickup}</Text>
          <Text className="text-sm text-ink">Điểm trả đã chọn: {dropoff}</Text>
        </>
      )}
      {details && total !== 'Chưa có dữ liệu' && (
        <>
          {typeof distance === 'number' && Number.isFinite(distance) && distance > 0 && (
            <FareRow
              label="Quãng đường tính giá trên tuyến"
              value={`${(distance / 1000).toLocaleString('vi-VN', { maximumFractionDigits: 2 })} km`}
            />
          )}
          {rate && <FareRow label="Đơn giá tài xế đã đăng" value={`${rate}/km`} />}
          <FareRow label="Phần chia chi phí" value={moneyLabel(details.baseAmount)} />
          <FareRow
            label={
              Number.isFinite(feePercent)
                ? `Phí nền tảng (${feePercent.toLocaleString('vi-VN')}%)`
                : 'Phí nền tảng'
            }
            value={moneyLabel(details.platformFee)}
          />
          {discount && (
            <FareRow
              label={
                discountPercent ? `Ưu đãi khách quen (${discountPercent}%)` : 'Ưu đãi khách quen'
              }
              value={`−${moneyLabel(details.discountAmount)}`}
            />
          )}
          {!!adjustment && (
            <FareRow
              label="Điều chỉnh làm tròn"
              value={`${adjustment > 0 ? '+' : ''}${moneyLabel(details.roundingAdjustment, true)}`}
            />
          )}
        </>
      )}
      <FareRow
        label={seats ? `Tổng dự kiến · ${seats} ghế` : 'Tổng dự kiến'}
        value={total}
        strong
      />
      {details && total !== 'Chưa có dữ liệu' && (
        <Text className="text-xs text-muted">
          Giá tính theo chặng được ghép trên tuyến xe. Mỗi đoạn lấy số km × đơn giá, rồi chia theo
          số ghế của bạn trên tổng số ghế đặt trên đoạn đó. Phí nền tảng tính trên phần chia của
          bạn.
        </Text>
      )}
    </View>
  );
}

function FareRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <View className="flex-row flex-wrap justify-between gap-x-3 gap-y-0.5">
      <Text className={strong ? 'font-semibold text-ink' : 'text-sm text-muted'}>{label}</Text>
      <Text className={strong ? 'font-bold text-primary' : 'text-sm text-ink'}>{value}</Text>
    </View>
  );
}
