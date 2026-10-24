import React, { useCallback } from 'react';
import { Pressable, Text, View, AppState } from 'react-native';
import { useQuery } from '@apollo/client/react';
import { useFocusEffect, useRouter } from 'expo-router';
import { MY_ACTIVE_TRIPS_QUERY } from '@/graphql/queries/active-trip.queries';
import type { ActiveTripView } from '@/types/active-trip';
import { useAuth } from '@/context/auth.context';
import { activeTime, currentVehiclePosition } from '@/lib/active-trip-presentation';
export function ActiveTripsHome() {
  const { user } = useAuth();
  const router = useRouter();
  const userId = user?.id;
  const query = useQuery<{ myActiveTrips: ActiveTripView[] }>(MY_ACTIVE_TRIPS_QUERY, {
    skip: !user,
    fetchPolicy: 'no-cache',
  });
  const refetch = query.refetch;
  useFocusEffect(
    useCallback(() => {
      if (!userId) return;
      const refresh = () => {
        if (AppState.currentState === 'active') void refetch().catch(() => {});
      };
      refresh();
      const timer = setInterval(refresh, 15000);
      const listener = AppState.addEventListener('change', (s) => {
        if (s === 'active') refresh();
      });
      return () => {
        clearInterval(timer);
        listener.remove();
      };
    }, [refetch, userId]),
  );
  const trips = query.data?.myActiveTrips?.filter((t) => t.viewerId === user?.id) ?? [];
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
            className="mt-3 p-4 rounded-2xl bg-brand-50 border border-emerald-200"
          >
            <Text className="text-brand-700 font-bold">
              {t.role === 'DRIVER' ? 'Bạn đang lái chuyến này' : 'Xe đang tới đón bạn'} · Đang diễn
              ra
            </Text>
            <Text className="text-ink font-semibold mt-2">
              {next?.label ?? 'Theo dõi hành trình'}
            </Text>
            {next?.appointment && (
              <Text className="mt-1">
                Hẹn {activeTime(next.appointment)} · Xe tới{' '}
                {fresh ? activeTime(next.eta) : 'Đang cập nhật'}
              </Text>
            )}
            <Text className="text-brand-700 mt-2">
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
          <Text className="text-red-700">Chưa tải được chuyến đang diễn ra. Chạm để thử lại.</Text>
        </Pressable>
      )}
    </View>
  );
}
