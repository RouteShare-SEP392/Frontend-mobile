import { Text, View } from 'react-native';
import { RouteMarker } from '@/components/common/route-marker';
import { activeTime } from '@/lib/active-trip-presentation';
import { colors } from '@/theme/colors';
import type { ActiveMilestone } from '@/types/active-trip';

const stopLabels: Record<string, string> = {
  PICKUP: 'Điểm đón',
  DROPOFF: 'Điểm trả',
  REST: 'Điểm dừng',
  DESTINATION: 'Điểm đến',
};
const stopMarkers = { PICKUP: 'pickup', DROPOFF: 'destination', REST: 'rest-pin' } as const;

export function PassengerNextStop({
  stop,
  fresh,
  distanceMeters,
}: {
  stop: ActiveMilestone;
  fresh: boolean;
  distanceMeters?: number | null;
}) {
  const distance =
    fresh && distanceMeters != null
      ? `${(distanceMeters / 1000).toFixed(1).replace('.', ',')} km`
      : null;
  const marker = stopMarkers[stop.type as keyof typeof stopMarkers] ?? 'destination';

  return (
    <View className="mt-4 gap-3 rounded-2xl border border-primary-border bg-primary-soft p-3">
      <View className="flex-row items-start gap-3">
        <View className="h-9 w-9 items-center justify-center rounded-xl bg-surface">
          <RouteMarker kind={marker} compact surfaceColor={colors.surface} />
        </View>
        <View className="min-w-0 flex-1 gap-1">
          <View className="flex-row flex-wrap items-center justify-between gap-x-2 gap-y-1">
            <Text className="shrink text-xs font-semibold text-primary">
              Điểm tiếp theo · {stopLabels[stop.type] ?? 'Điểm đến'}
            </Text>
            {distance && (
              <Text className="rounded-full bg-surface px-2 py-1 text-xs font-semibold text-ink">
                {distance}
              </Text>
            )}
          </View>
          <Text className="text-base font-semibold text-ink">{stop.label}</Text>
          {stop.passengerName && (
            <Text className="text-sm text-muted">
              {stop.passengerName}
              {stop.seats != null ? ` · ${stop.seats} chỗ` : ''}
            </Text>
          )}
        </View>
      </View>
      <View className="flex-row flex-wrap gap-x-3 gap-y-2 border-t border-primary-border pt-2">
        {stop.appointment && (
          <View className="min-w-0 grow basis-28">
            <Text className="text-xs text-muted">Giờ hẹn</Text>
            <Text className="mt-0.5 text-sm font-semibold text-ink">
              {activeTime(stop.appointment)}
            </Text>
          </View>
        )}
        <View className="min-w-0 grow basis-28">
          <Text className="text-xs text-muted">Xe dự kiến tới</Text>
          <Text className="mt-0.5 text-sm font-semibold text-primary">
            {fresh ? activeTime(stop.eta) : 'Đang cập nhật'}
          </Text>
        </View>
      </View>
    </View>
  );
}
