import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useUser } from '@clerk/clerk-expo';
import { useTripSearchStore } from '@/stores/use-search-store';
import {
  MapPin,
  Calendar,
  Users,
  Search,
  ShieldCheck,
  Leaf,
  PiggyBank,
} from 'lucide-react-native';

export default function HomeScreen() {
  const { user } = useUser();
  const {
    origin,
    destination,
    departureDate,
    seatsNeeded,
    setOrigin,
    setDestination,
    setDepartureDate,
    setSeatsNeeded,
  } = useTripSearchStore();

  const onSearchPress = () => {
    console.log('Searching trips with:', {
      origin,
      destination,
      departureDate,
      seatsNeeded,
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1">
        {/* Hero Header */}
        <View className="bg-emerald-500 px-6 pt-8 pb-14 rounded-b-3xl shadow-sm">
          <Text className="text-white text-sm font-medium opacity-90">
            Xin chào, {user?.firstName || user?.emailAddresses?.[0]?.emailAddress?.split('@')[0] || 'bạn'}! 👋
          </Text>
          <Text className="text-white text-2xl font-bold mt-1">
            Hôm nay bạn muốn đi đâu?
          </Text>
          <Text className="text-emerald-100 text-xs mt-1">
            Tìm chuyến đi cùng lộ trình, chia sẻ chi phí minh bạch
          </Text>
        </View>

        {/* Search Card (Floating) */}
        <View className="mx-6 -mt-8 bg-white rounded-2xl p-5 shadow-lg shadow-gray-200 border border-gray-100">
          {/* Origin Input */}
          <View className="flex-row items-center border-b border-gray-100 pb-3 mb-3">
            <View className="w-8 h-8 rounded-full bg-emerald-50 items-center justify-center mr-3">
              <MapPin size={18} color="#10b981" />
            </View>
            <View className="flex-1">
              <Text className="text-[10px] uppercase font-bold text-gray-400">
                Điểm xuất phát
              </Text>
              <TextInput
                value={origin}
                onChangeText={setOrigin}
                placeholder="Nhập điểm đi (VD: Quận 1, TP.HCM)"
                placeholderTextColor="#9ca3af"
                className="text-sm font-semibold text-gray-800 mt-0.5"
              />
            </View>
          </View>

          {/* Destination Input */}
          <View className="flex-row items-center border-b border-gray-100 pb-3 mb-3">
            <View className="w-8 h-8 rounded-full bg-red-50 items-center justify-center mr-3">
              <MapPin size={18} color="#ef4444" />
            </View>
            <View className="flex-1">
              <Text className="text-[10px] uppercase font-bold text-gray-400">
                Điểm đến
              </Text>
              <TextInput
                value={destination}
                onChangeText={setDestination}
                placeholder="Nhập điểm đến (VD: Vũng Tàu, Đồng Nai)"
                placeholderTextColor="#9ca3af"
                className="text-sm font-semibold text-gray-800 mt-0.5"
              />
            </View>
          </View>

          {/* Date & Seats Row */}
          <View className="flex-row items-center justify-between border-b border-gray-100 pb-3 mb-4">
            <View className="flex-row items-center flex-1 mr-2">
              <Calendar size={18} color="#6b7280" className="mr-2.5" />
              <View>
                <Text className="text-[10px] uppercase font-bold text-gray-400">
                  Ngày đi
                </Text>
                <Text className="text-xs font-semibold text-gray-700 mt-0.5">
                  {departureDate}
                </Text>
              </View>
            </View>

            <View className="flex-row items-center flex-1 ml-2">
              <Users size={18} color="#6b7280" className="mr-2.5" />
              <View>
                <Text className="text-[10px] uppercase font-bold text-gray-400">
                  Số người
                </Text>
                <Text className="text-xs font-semibold text-gray-700 mt-0.5">
                  {seatsNeeded} người
                </Text>
              </View>
            </View>
          </View>

          {/* Search Button */}
          <TouchableOpacity
            onPress={onSearchPress}
            className="bg-emerald-500 py-3.5 rounded-xl flex-row items-center justify-center active:bg-emerald-600 shadow-sm shadow-emerald-200"
          >
            <Search size={18} color="#ffffff" strokeWidth={2.5} />
            <Text className="text-white font-bold text-sm ml-2">
              Tìm kiếm chuyến đi
            </Text>
          </TouchableOpacity>
        </View>

        {/* Value Propositions */}
        <View className="px-6 mt-8 mb-10">
          <Text className="text-base font-bold text-gray-900 mb-4">
            Tại sao chọn RouteShare?
          </Text>

          <View className="flex-row justify-between">
            <View className="flex-1 bg-white p-4 rounded-xl border border-gray-100 mr-2 items-center">
              <View className="w-10 h-10 rounded-full bg-emerald-50 items-center justify-center mb-2">
                <PiggyBank size={20} color="#10b981" />
              </View>
              <Text className="text-xs font-bold text-gray-800 text-center">
                Tiết kiệm chi phí
              </Text>
              <Text className="text-[10px] text-gray-400 text-center mt-1">
                San sẻ tiền xăng & phí cầu đường
              </Text>
            </View>

            <View className="flex-1 bg-white p-4 rounded-xl border border-gray-100 mx-1 items-center">
              <View className="w-10 h-10 rounded-full bg-blue-50 items-center justify-center mb-2">
                <ShieldCheck size={20} color="#3b82f6" />
              </View>
              <Text className="text-xs font-bold text-gray-800 text-center">
                An tâm & Tin cậy
              </Text>
              <Text className="text-[10px] text-gray-400 text-center mt-1">
                Xác thực CCCD & Bằng lái minh bạch
              </Text>
            </View>

            <View className="flex-1 bg-white p-4 rounded-xl border border-gray-100 ml-2 items-center">
              <View className="w-10 h-10 rounded-full bg-green-50 items-center justify-center mb-2">
                <Leaf size={20} color="#16a34a" />
              </View>
              <Text className="text-xs font-bold text-gray-800 text-center">
                Bảo vệ môi trường
              </Text>
              <Text className="text-[10px] text-gray-400 text-center mt-1">
                Giảm khí thải carbon & kẹt xe
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
