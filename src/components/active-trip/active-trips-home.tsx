import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useActiveTripsHome } from '@/hooks/use-active-trips-home';
import { activeTime, currentVehiclePosition } from '@/lib/active-trip-presentation';
export function ActiveTripsHome() {
  const router = useRouter();
  const query = useActiveTripsHome();
  const { trips, refetch } = query;
  if (!trips.length && !query.error) return null;
  return (
    <View className="mx-5 mt-5">
      <Text className="font-bold text-base text-ink">Chuyến đang diễn ra</Text>
      {trips.map((t) => {
        const next = t.milestones[0];
        const fresh =
          !!currentVehiclePosition(t.position, t.gpsMaxAgeSeconds) &&
          t.positionQuality === 'USABLE';
        return (
          <Pressable
            key={`${t.tripId}:${t.bookingId ?? 'driver'}`}
            accessibilityRole="button"
            onPress={() =>
              router.push({
                pathname: '/active-trip',
                params: { tripId: t.tripId, ...(t.bookingId ? { bookingId: t.bookingId } : {}) },
              })
            }
            className="mt-3 p-4 rounded-2xl bg-primary-soft border border-primary-border"
          >
            <Text className="text-primary font-bold">
              {t.role === 'DRIVER' ? 'Bạn đang lái chuyến này' : 'Xe đang tới đón bạn'} · Đang diễn
              ra
            </Text>
            <Text className="text-ink font-semibold mt-2">
              {next?.label ?? 'Theo dõi hành trình'}
            </Text>
            {next?.appointment && (
              <Text className="mt-1 text-ink">
                Hẹn {activeTime(next.appointment)} · Xe tới{' '}
                {fresh ? activeTime(next.eta) : 'Đang cập nhật'}
              </Text>
            )}
            <Text className="text-primary font-semibold mt-2">
              Mở bản đồ
              {t.role === 'DRIVER' && t.pendingCount ? ` · ${t.pendingCount} yêu cầu chờ` : ''} →
            </Text>
          </Pressable>
        );
      })}
      {query.error && (
        <Pressable
          accessibilityRole="button"
          onPress={() => void refetch().catch(() => {})}
          className="min-h-11 justify-center"
        >
          <Text className="text-danger">Chưa tải được chuyến đang diễn ra. Chạm để thử lại.</Text>
        </Pressable>
      )}
    </View>
  );
}
