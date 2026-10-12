import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Car, Clock, ChevronRight, ShieldCheck, Users } from 'lucide-react-native';
import { PublishedTrip } from '@/types/published-trip';

function formatTripDateTime(isoString: string) {
  try {
    const date = new Date(isoString);
    const timeStr = date.toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const dateStr = date.toLocaleDateString('vi-VN', {
      weekday: 'short',
      day: '2-digit',
      month: '2-digit',
    });
    return `${timeStr} · ${dateStr}`;
  } catch {
    return isoString;
  }
}

function getStatusBadge(status: string) {
  switch (status) {
    case 'PUBLISHED':
      return {
        label: 'Sắp khởi hành',
        bg: 'bg-emerald-50',
        text: 'text-emerald-700',
        border: 'border-emerald-200',
      };
    case 'IN_PROGRESS':
      return {
        label: 'Đang di chuyển',
        bg: 'bg-blue-50',
        text: 'text-blue-700',
        border: 'border-blue-200',
      };
    case 'COMPLETED':
      return {
        label: 'Đã hoàn tất',
        bg: 'bg-gray-100',
        text: 'text-gray-700',
        border: 'border-gray-200',
      };
    case 'CANCELLED':
      return {
        label: 'Đã huỷ',
        bg: 'bg-red-50',
        text: 'text-red-700',
        border: 'border-red-200',
      };
    default:
      return {
        label: status,
        bg: 'bg-gray-50',
        text: 'text-gray-600',
        border: 'border-gray-200',
      };
  }
}

interface Props {
  trip: PublishedTrip;
  onOpen: (tripId: string) => void;
}

/** A trip the current user published as a driver. */
export function PublishedTripCard({ trip, onOpen }: Props) {
  const statusBadge = getStatusBadge(trip.status);
  const sortedStops = [...(trip.stops ?? [])].sort((a, b) => a.sequenceOrder - b.sequenceOrder);
  const originStop = sortedStops[0];
  const destStop = sortedStops[sortedStops.length - 1];

  return (
    <TouchableOpacity
      onPress={() => onOpen(trip.id)}
      activeOpacity={0.85}
      className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-sm mb-3"
    >
      {/* Top Bar: Driver Badge & Status */}
      <View className="flex-row items-center justify-between pb-3 border-b border-gray-100">
        <View className="bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 flex-row items-center">
          <ShieldCheck size={12} color="#059669" />
          <Text className="text-[10px] font-bold text-emerald-800 ml-1">Tài xế · Xe của bạn</Text>
        </View>

        <View
          className={`px-2.5 py-0.5 rounded-full border ${statusBadge.bg} ${statusBadge.border}`}
        >
          <Text className={`text-[10px] font-bold ${statusBadge.text}`}>{statusBadge.label}</Text>
        </View>
      </View>

      {/* Departure Time */}
      <View className="flex-row items-center mt-3 mb-2.5">
        <Clock size={14} color="#059669" />
        <Text className="text-sm font-bold text-gray-900 ml-1.5">
          {formatTripDateTime(trip.departureTime)}
        </Text>
        {trip.totalDistanceKm > 0 && (
          <Text className="text-xs text-gray-400 ml-2">
            · {trip.totalDistanceKm} km (~{trip.totalDurationMinutes} phút)
          </Text>
        )}
      </View>

      {/* Route points */}
      <View className="my-2 bg-gray-50/80 rounded-xl p-3 border border-gray-100">
        <View className="flex-row items-center">
          <View className="w-2.5 h-2.5 rounded-full bg-emerald-500 mr-2.5" />
          <Text className="text-xs font-semibold text-gray-800 flex-1" numberOfLines={1}>
            {originStop?.stopName || originStop?.stopAddress || 'Điểm đón'}
          </Text>
        </View>

        <View className="w-0.5 h-3.5 bg-gray-200 ml-1 my-0.5" />

        <View className="flex-row items-center">
          <View className="w-2.5 h-2.5 rounded-sm bg-orange-500 mr-2.5" />
          <Text className="text-xs font-semibold text-gray-800 flex-1" numberOfLines={1}>
            {destStop?.stopName || destStop?.stopAddress || 'Điểm đến'}
          </Text>
        </View>
      </View>

      {trip.stops.some((s) => s.stopType === 'INTERMEDIATE_STOP') && (
        <Text className="text-xs text-gray-600 mb-2">
          {trip.stops.filter((s) => s.stopType === 'INTERMEDIATE_STOP').length} điểm nghỉ ·{' '}
          {trip.stops
            .filter((s) => s.stopType === 'INTERMEDIATE_STOP')
            .sort((a, b) => a.sequenceOrder - b.sequenceOrder)
            .map((s) => s.stopName || s.stopAddress)
            .join(' → ')}
        </Text>
      )}
      {/* Vehicle & Seats & Pricing Info */}
      <View className="flex-row items-center justify-between pt-2">
        <View className="flex-row items-center flex-1">
          <Car size={13} color="#6b7280" />
          <Text className="text-[11px] text-gray-600 font-medium ml-1.5" numberOfLines={1}>
            {trip.vehicle
              ? `${trip.vehicle.make} ${trip.vehicle.model} (${trip.vehicle.plateNumber})`
              : 'Xe cá nhân'}
          </Text>
        </View>

        <View className="flex-row items-center ml-2">
          <Users size={12} color="#059669" />
          <Text className="text-[11px] font-bold text-emerald-700 ml-1">
            Còn {trip.availableSeats}/{trip.totalSeatsOffered} ghế
          </Text>

          {trip.pricing && (
            <Text className="text-xs font-bold text-gray-900 ml-2">
              {trip.pricing.baseCostPerKm.toLocaleString('vi-VN')} đ/km
            </Text>
          )}

          <ChevronRight size={16} color="#9ca3af" />
        </View>
      </View>
    </TouchableOpacity>
  );
}
