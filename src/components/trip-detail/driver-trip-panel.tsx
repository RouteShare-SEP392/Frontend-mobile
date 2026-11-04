import { useRouter } from 'expo-router';
import React from 'react';
import { Text, View, Pressable } from 'react-native';
import { DriverTripOperations } from '@/components/booking/driver-trip-operations';
import type { ScheduledTripStop } from '@/lib/stored-trip-itinerary';
import { formatVnd } from '@/lib/cost-estimate';
import { TripItinerary } from './trip-itinerary';
import { TripSection } from './trip-section';

interface Props {
  trip: {
    id: string;
    departureTime: string;
    status: string;
    cancellationReason?: string | null;
    isInstantBooking: boolean;
    totalSeatsOffered: number;
    totalDistanceKm: number;
    totalDurationMinutes: number;
    stops: ScheduledTripStop[];
    driverNotes?: string;
    vehicle?: { make: string; model: string; plateNumber: string };
    pricing?: { baseCostPerKm: number; totalEstimatedFare: number };
  };
  statusLabel: string;
}
export function DriverTripPanel({ trip, statusLabel }: Props) {
  const router = useRouter();
  const stops = [...trip.stops].sort((a, b) => a.sequenceOrder - b.sequenceOrder);
  const label = (stop: ScheduledTripStop | undefined) =>
    stop?.stopName || stop?.stopAddress || 'Chưa có địa điểm';
  const route = `${label(stops[0])} → ${label(stops[stops.length - 1])}`;
  const rests = stops.filter((s) => s.stopType === 'INTERMEDIATE_STOP').length;
  return (
    <>
      <View className="bg-white rounded-[20px] p-4 mb-3 border border-gray-100">
        <View className="flex-row items-center justify-between gap-3">
          <View className="flex-row items-baseline gap-2 flex-1">
            <Text className="font-bold text-ink text-2xl">
              {new Date(trip.departureTime).toLocaleTimeString('vi-VN', {
                timeZone: 'Asia/Ho_Chi_Minh',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </Text>
            <Text className="text-muted text-sm">
              {new Date(trip.departureTime).toLocaleDateString('vi-VN', {
                timeZone: 'Asia/Ho_Chi_Minh',
                day: '2-digit',
                month: '2-digit',
              })}
            </Text>
          </View>
          <Text className="text-xs text-brand-700 font-bold bg-brand-50 px-2.5 py-1.5 rounded-lg">
            {statusLabel}
          </Text>
        </View>
        <View className="mt-3 gap-2">
          {[stops[0], stops[stops.length - 1]].map((stop, index) => (
            <View key={index} className="flex-row items-center gap-2.5">
              <View
                className={
                  index === 0
                    ? 'w-2 h-2 rounded-full bg-brand-700'
                    : 'w-2 h-2 rounded-full border border-gray-400'
                }
              />
              <Text
                accessibilityLabel={label(stop)}
                className="text-ink text-sm flex-1"
                numberOfLines={1}
              >
                {label(stop)}
              </Text>
            </View>
          ))}
        </View>
        {trip.status === 'CANCELLED' && (
          <Text className="text-sm text-red-700 mt-3">
            {trip.cancellationReason === 'VEHICLE_BREAKDOWN'
              ? 'Chuyến gián đoạn do xe gặp sự cố.'
              : 'Chuyến đã hủy.'}
          </Text>
        )}
        <Text className="text-xs text-muted mt-3 pt-3 border-t border-gray-100">
          {trip.totalSeatsOffered} ghế ·{' '}
          {trip.totalDistanceKm.toLocaleString('vi-VN', { maximumFractionDigits: 1 })} km ·{' '}
          {Math.round(trip.totalDurationMinutes)} phút
        </Text>
      </View>
      {['PUBLISHED', 'IN_PROGRESS'].includes(trip.status) && (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/trip-change', params: { tripId: trip.id } })}
          className="bg-white border border-gray-100 rounded-2xl p-4 mb-3"
        >
          <Text className="text-brand-700 font-semibold">Quản lý chuyến đã đăng →</Text>
        </Pressable>
      )}
      <DriverTripOperations
        tripId={trip.id}
        accepting={trip.status === 'PUBLISHED'}
        completed={trip.status === 'COMPLETED' || trip.status === 'CANCELLED'}
      />
      <TripSection
        title="Lộ trình đã đăng"
        tone="route"
        summary={`${route} · ${rests} điểm nghỉ · ${trip.totalDurationMinutes} phút`}
      >
        <TripItinerary stops={stops} embedded />
      </TripSection>
      <TripSection
        title="Chi phí & thông tin xe"
        tone="cost"
        summary={`${trip.vehicle ? `${trip.vehicle.make} ${trip.vehicle.model}` : 'Xe đã đăng ký'}${trip.pricing ? ` · ${formatVnd(trip.pricing.baseCostPerKm)}/km` : ''}`}
      >
        <Text className="text-ink font-semibold">
          {trip.vehicle
            ? `${trip.vehicle.make} ${trip.vehicle.model} · ${trip.vehicle.plateNumber}`
            : 'Xe đã đăng ký'}
        </Text>
        {trip.pricing && (
          <Text className="text-brand-700 font-semibold mt-3">
            Mức chia sẻ: {formatVnd(trip.pricing.baseCostPerKm)}/km
          </Text>
        )}
        <Text className="text-muted text-xs leading-5 mt-2">
          Chi phí chốt khi trả khách, theo chặng và số người cùng đi.
        </Text>
        {trip.driverNotes && (
          <Text className="text-ink text-sm leading-5 mt-3">Ghi chú: {trip.driverNotes}</Text>
        )}
      </TripSection>
    </>
  );
}
