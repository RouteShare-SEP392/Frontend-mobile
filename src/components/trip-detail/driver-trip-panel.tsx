import { useRouter } from 'expo-router';
import React from 'react';
import { Text, View, Pressable } from 'react-native';
import { DriverTripOperations } from '@/components/booking/driver-trip-operations';
import type { ScheduledTripStop } from '@/lib/stored-trip-itinerary';
import { formatVndRate } from '@/lib/cost-estimate';
import { tripDateWeekdayLabel } from '@/lib/trip-calendar';
import { TripItinerary } from './trip-itinerary';
import { TripSection } from './trip-section';
import { Badge, type BadgeTone } from '@/components/ui/primitives';
import { publishedTripStatusParts } from '@/lib/booking-status-copy';
import { EndedReasonNote } from '@/components/trips/ended-reason-note';
import { VehicleSummary } from '@/components/common/vehicle-summary';

function tripStatusTone(status: string): BadgeTone {
  switch (status) {
    case 'CANCELLED':
      return 'danger';
    case 'COMPLETED':
    case 'EXPIRED':
      return 'neutral';
    case 'DRAFT':
      return 'warning';
    case 'IN_PROGRESS':
      return 'info';
    default:
      return 'brand';
  }
}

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
    vehicle?: {
      make: string;
      model: string;
      plateNumber: string;
      vehicleType?: string | null;
      color?: string | null;
      photoUrl?: string | null;
    };
    pricing?: { baseCostPerKm: number; totalEstimatedFare: number };
  };
  statusLabel: string;
}
export function DriverTripPanel({ trip, statusLabel }: Props) {
  const router = useRouter();
  const stops = [...trip.stops].sort((a, b) => a.sequenceOrder - b.sequenceOrder);
  const endedReason = publishedTripStatusParts({
    status: trip.status as 'CANCELLED' | 'EXPIRED',
    cancellationReason: trip.cancellationReason,
  });
  return (
    <>
      <View className="bg-surface rounded-[20px] p-4 mb-3 border border-border">
        <View className="flex-row items-center justify-between gap-3">
          <View className="flex-row items-baseline gap-2 flex-1">
            <Text className="font-bold text-ink text-2xl">
              {new Date(trip.departureTime).toLocaleTimeString('vi-VN', {
                timeZone: 'Asia/Ho_Chi_Minh',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </Text>
            <Text className="text-ink text-[15px] font-bold">
              {tripDateWeekdayLabel(trip.departureTime)}
            </Text>
          </View>
          <Badge label={statusLabel} tone={tripStatusTone(trip.status)} variant="outline" />
        </View>
        <View className="mt-3">
          <TripItinerary stops={stops} embedded />
        </View>
        {!!endedReason && (
          <View className="mt-3">
            <EndedReasonNote
              summary={endedReason.summary}
              detail={endedReason.detail}
              summaryClassName={`text-sm font-semibold ${trip.status === 'CANCELLED' ? 'text-danger' : 'text-ink'}`}
            />
          </View>
        )}
        <Text className="text-xs text-muted mt-3 pt-3 border-t border-border">
          {trip.totalSeatsOffered} ghế ·{' '}
          {trip.totalDistanceKm.toLocaleString('vi-VN', { maximumFractionDigits: 1 })} km ·{' '}
          {Math.round(trip.totalDurationMinutes)} phút
        </Text>
      </View>
      {['PUBLISHED', 'IN_PROGRESS'].includes(trip.status) && (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/trip-change', params: { tripId: trip.id } })}
          className="bg-surface border border-border rounded-2xl p-4 mb-3"
        >
          <Text className="text-primary font-semibold">Quản lý chuyến đã đăng →</Text>
        </Pressable>
      )}
      <DriverTripOperations
        tripId={trip.id}
        accepting={trip.status === 'PUBLISHED'}
        completed={trip.status === 'COMPLETED' || trip.status === 'CANCELLED'}
      />
      <TripSection
        title="Chi phí & thông tin xe"
        tone="cost"
        summary={`${trip.vehicle ? `${trip.vehicle.make} ${trip.vehicle.model}` : 'Xe đã đăng ký'}${trip.pricing ? ` · ${formatVndRate(trip.pricing.baseCostPerKm)}/km` : ''}`}
      >
        <VehicleSummary
          type={trip.vehicle?.vehicleType}
          label={trip.vehicle ? `${trip.vehicle.make} ${trip.vehicle.model}` : null}
          plate={trip.vehicle?.plateNumber}
          color={trip.vehicle?.color}
          photoUrl={trip.vehicle?.photoUrl}
        />
        {trip.pricing && (
          <Text className="text-primary font-semibold mt-3">
            Mức chia sẻ: {formatVndRate(trip.pricing.baseCostPerKm)}/km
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
