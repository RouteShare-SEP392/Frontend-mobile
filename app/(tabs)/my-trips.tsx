import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useQuery } from '@apollo/client/react';
import {
  Car,
  Clock,
  ChevronRight,
  ShieldCheck,
  AlertCircle,
  PlusCircle,
  Users,
} from 'lucide-react-native';
import { MY_PUBLISHED_TRIPS_QUERY } from '@/graphql/queries/trip.queries';

interface TripStopItem {
  id: string;
  sequenceOrder: number;
  stopName: string;
  stopAddress: string;
  stopType: string;
}

interface PublishedTripItem {
  id: string;
  departureTime: string;
  estimatedArrivalTime: string;
  totalSeatsOffered: number;
  availableSeats: number;
  totalDistanceKm: number;
  totalDurationMinutes: number;
  status: 'DRAFT' | 'PUBLISHED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  vehicle?: {
    id: string;
    make: string;
    model: string;
    plateNumber: string;
    color?: string;
    photoUrl?: string;
  };
  stops: TripStopItem[];
  pricing?: {
    id: string;
    baseCostPerKm: number;
    totalEstimatedFare: number;
  };
}

interface MyPublishedTripsData {
  myPublishedTrips: PublishedTripItem[];
}

export default function MyTripsScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'upcoming' | 'history'>('upcoming');

  const { data, loading, error, refetch } = useQuery<MyPublishedTripsData>(
    MY_PUBLISHED_TRIPS_QUERY,
    {
      fetchPolicy: 'cache-and-network',
    },
  );

  const allTrips = data?.myPublishedTrips ?? [];

  const upcomingTrips = allTrips.filter(
    (trip) => trip.status === 'PUBLISHED' || trip.status === 'IN_PROGRESS',
  );

  const historyTrips = allTrips.filter(
    (trip) => trip.status === 'COMPLETED' || trip.status === 'CANCELLED',
  );

  const displayedTrips = activeTab === 'upcoming' ? upcomingTrips : historyTrips;

  const formatTripDateTime = (isoString: string) => {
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
  };

  const getStatusBadge = (status: string) => {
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
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['top']}>
      {/* Header */}
      <View className="px-5 pt-4 pb-3 bg-white border-b border-gray-100">
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-2xl font-bold text-gray-900">Chuyến đi của tôi</Text>
            <Text className="text-xs text-gray-500 mt-0.5">
              Theo dõi và quản lý các hành trình chia sẻ
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => router.push('/(tabs)/publish')}
            className="w-10 h-10 rounded-full bg-emerald-50 items-center justify-center border border-emerald-200 active:bg-emerald-100"
            accessibilityRole="button"
            accessibilityLabel="Đăng chuyến mới"
          >
            <PlusCircle size={20} color="#059669" />
          </TouchableOpacity>
        </View>

        {/* Tab Switchers */}
        <View className="flex-row mt-4 bg-gray-100 p-1 rounded-xl">
          <TouchableOpacity
            onPress={() => setActiveTab('upcoming')}
            className={`flex-1 py-2.5 rounded-lg items-center ${
              activeTab === 'upcoming' ? 'bg-white shadow-sm' : ''
            }`}
          >
            <Text
              className={`text-xs font-bold ${
                activeTab === 'upcoming' ? 'text-emerald-700' : 'text-gray-500'
              }`}
            >
              Sắp tới ({upcomingTrips.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setActiveTab('history')}
            className={`flex-1 py-2.5 rounded-lg items-center ${
              activeTab === 'history' ? 'bg-white shadow-sm' : ''
            }`}
          >
            <Text
              className={`text-xs font-bold ${
                activeTab === 'history' ? 'text-emerald-700' : 'text-gray-500'
              }`}
            >
              Lịch sử ({historyTrips.length})
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Content List */}
      <ScrollView
        className="flex-1 px-5 pt-4"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={loading && allTrips.length === 0}
            onRefresh={() => refetch()}
            colors={['#059669']}
          />
        }
      >
        {/* Error notice if any */}
        {error && (
          <View className="bg-red-50 border border-red-200 rounded-2xl p-3 mb-4 flex-row items-center">
            <AlertCircle size={18} color="#ef4444" />
            <Text className="text-xs text-red-700 ml-2 flex-1">
              {error.message || 'Không thể tải danh sách chuyến đi lúc này. Kéo xuống để thử lại.'}
            </Text>
          </View>
        )}

        {/* Trips List */}
        {displayedTrips.length > 0 ? (
          <View className="space-y-3 pb-8">
            {displayedTrips.map((trip) => {
              const statusBadge = getStatusBadge(trip.status);
              const sortedStops = [...(trip.stops ?? [])].sort(
                (a, b) => a.sequenceOrder - b.sequenceOrder,
              );
              const originStop = sortedStops[0];
              const destStop = sortedStops[sortedStops.length - 1];

              return (
                <TouchableOpacity
                  key={trip.id}
                  onPress={() =>
                    router.push({
                      pathname: '/(tabs)/trip-detail',
                      params: { id: trip.id },
                    })
                  }
                  activeOpacity={0.85}
                  className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-sm"
                >
                  {/* Top Bar: Driver Badge & Status */}
                  <View className="flex-row items-center justify-between pb-3 border-b border-gray-100">
                    <View className="flex-row items-center">
                      <View className="bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 flex-row items-center">
                        <ShieldCheck size={12} color="#059669" />
                        <Text className="text-[10px] font-bold text-emerald-800 ml-1">
                          Tài xế · Xe của bạn
                        </Text>
                      </View>
                    </View>

                    <View
                      className={`px-2.5 py-0.5 rounded-full border ${statusBadge.bg} ${statusBadge.border}`}
                    >
                      <Text className={`text-[10px] font-bold ${statusBadge.text}`}>
                        {statusBadge.label}
                      </Text>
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
                    {/* Origin */}
                    <View className="flex-row items-center">
                      <View className="w-2.5 h-2.5 rounded-full bg-emerald-500 mr-2.5" />
                      <Text
                        className="text-xs font-semibold text-gray-800 flex-1"
                        numberOfLines={1}
                      >
                        {originStop?.stopName || originStop?.stopAddress || 'Điểm đón'}
                      </Text>
                    </View>

                    <View className="w-0.5 h-3.5 bg-gray-200 ml-1 my-0.5" />

                    {/* Destination */}
                    <View className="flex-row items-center">
                      <View className="w-2.5 h-2.5 rounded-sm bg-orange-500 mr-2.5" />
                      <Text
                        className="text-xs font-semibold text-gray-800 flex-1"
                        numberOfLines={1}
                      >
                        {destStop?.stopName || destStop?.stopAddress || 'Điểm đến'}
                      </Text>
                    </View>
                  </View>

                  {/* Vehicle & Seats & Pricing Info */}
                  <View className="flex-row items-center justify-between pt-2">
                    <View className="flex-row items-center flex-1">
                      <Car size={13} color="#6b7280" />
                      <Text
                        className="text-[11px] text-gray-600 font-medium ml-1.5"
                        numberOfLines={1}
                      >
                        {trip.vehicle
                          ? `${trip.vehicle.make} ${trip.vehicle.model} (${trip.vehicle.plateNumber})`
                          : 'Xe cá nhân'}
                      </Text>
                    </View>

                    <View className="flex-row items-center space-x-3 ml-2">
                      <View className="flex-row items-center">
                        <Users size={12} color="#059669" />
                        <Text className="text-[11px] font-bold text-emerald-700 ml-1">
                          Còn {trip.availableSeats}/{trip.totalSeatsOffered} ghế
                        </Text>
                      </View>

                      {trip.pricing && (
                        <Text className="text-xs font-bold text-gray-900 ml-2">
                          {trip.pricing.baseCostPerKm.toLocaleString('vi-VN')} đ/km
                        </Text>
                      )}

                      <ChevronRight size={16} color="#9ca3af" className="ml-1" />
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        ) : (
          /* Empty State */
          <View className="items-center justify-center py-16 px-4">
            <View className="w-16 h-16 rounded-full bg-emerald-50 items-center justify-center mb-3 border border-emerald-100">
              <Car size={28} color="#059669" />
            </View>
            <Text className="text-base font-bold text-gray-800">
              {activeTab === 'upcoming' ? 'Không có chuyến sắp tới' : 'Chưa có lịch sử chuyến đi'}
            </Text>
            <Text className="text-xs text-gray-500 mt-1 text-center max-w-[260px] leading-5">
              {activeTab === 'upcoming'
                ? 'Bạn chưa có chuyến xe nào đang mở. Hãy chia sẻ lộ trình xe trống của bạn để san sẻ chi phí xăng xe.'
                : 'Lịch sử các chuyến đi đã hoàn tất hoặc đã kết thúc sẽ được lưu trữ tại đây.'}
            </Text>

            {activeTab === 'upcoming' && (
              <TouchableOpacity
                onPress={() => router.push('/(tabs)/publish')}
                className="mt-6 bg-emerald-500 px-5 py-3 rounded-xl flex-row items-center shadow-md shadow-emerald-200 active:bg-emerald-600"
              >
                <PlusCircle size={16} color="#ffffff" />
                <Text className="text-white text-xs font-bold ml-1.5">Đăng chuyến đi ngay</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
