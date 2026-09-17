import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Car, Clock, CheckCircle } from 'lucide-react-native';

export default function MyTripsScreen() {
  const [activeTab, setActiveTab] = useState<'upcoming' | 'history'>('upcoming');

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="px-6 pt-6 pb-4 bg-white border-b border-gray-100">
        <Text className="text-2xl font-bold text-gray-900">
          Chuyến đi của tôi
        </Text>

        {/* Tab switchers */}
        <View className="flex-row mt-4 bg-gray-100 p-1 rounded-xl">
          <TouchableOpacity
            onPress={() => setActiveTab('upcoming')}
            className={`flex-1 py-2 rounded-lg items-center ${
              activeTab === 'upcoming' ? 'bg-white shadow-sm' : ''
            }`}
          >
            <Text
              className={`text-xs font-bold ${
                activeTab === 'upcoming' ? 'text-emerald-600' : 'text-gray-500'
              }`}
            >
              Sắp tới
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActiveTab('history')}
            className={`flex-1 py-2 rounded-lg items-center ${
              activeTab === 'history' ? 'bg-white shadow-sm' : ''
            }`}
          >
            <Text
              className={`text-xs font-bold ${
                activeTab === 'history' ? 'text-emerald-600' : 'text-gray-500'
              }`}
            >
              Lịch sử
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView className="flex-1 px-6 pt-6">
        <View className="items-center justify-center py-16">
          <View className="w-16 h-16 rounded-full bg-gray-100 items-center justify-center mb-3">
            <Car size={28} color="#9ca3af" />
          </View>
          <Text className="text-sm font-semibold text-gray-700">
            Chưa có chuyến đi nào
          </Text>
          <Text className="text-xs text-gray-400 mt-1 text-center max-w-[240px]">
            {activeTab === 'upcoming'
              ? 'Bạn chưa đặt chỗ hay đăng chuyến đi nào sắp khởi hành.'
              : 'Lịch sử các chuyến đi đã hoàn thành sẽ hiển thị tại đây.'}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
