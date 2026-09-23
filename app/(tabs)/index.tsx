import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useHomeScreen } from '@/hooks/use-home-screen';
import { useAuth } from '@/context/auth.context';
import { useRouter } from 'expo-router';
import { ChevronRight, CalendarDays, ShieldAlert } from 'lucide-react-native';
import { TripSearchCard } from '@/components/home/trip-search-card';

export default function HomeScreen() {
  const { avatarUrl, displayName, initials, greeting } = useHomeScreen();
  const { user } = useAuth();
  const router = useRouter();

  const isPhoneUnverified = user && !user.isPhoneVerified;

  return (
    <SafeAreaView className="flex-1 bg-emerald-500" edges={['top']}>
      <ScrollView className="flex-1 bg-gray-50" showsVerticalScrollIndicator={false}>
        {/* ── 1. Header ── */}
        <View className="bg-emerald-500 px-5 pt-2 pb-3">
          <View className="flex-row items-center">
            {avatarUrl ? (
              <Image
                source={{ uri: avatarUrl }}
                className="w-9 h-9 rounded-full border-2 border-emerald-300/40 mr-2.5 bg-emerald-600"
              />
            ) : (
              <View className="w-9 h-9 rounded-full bg-emerald-600 border-2 border-emerald-300/40 items-center justify-center mr-2.5">
                <Text className="text-white font-bold text-sm">{initials}</Text>
              </View>
            )}
            <View className="flex-1">
              <Text className="text-emerald-100 text-[11px]">{greeting}</Text>
              <Text className="text-white text-base font-bold">{displayName}</Text>
            </View>
            <View className="flex-row items-center bg-emerald-600/40 px-2 py-1 rounded-full">
              <View className="w-1.5 h-1.5 rounded-full bg-emerald-200 mr-1" />
              <Text className="text-emerald-100 text-[11px]">TP. HCM</Text>
            </View>
          </View>
        </View>

        {/* ── 2. Integrated Trip Search Card (Matches Image Mockup) ── */}
        {/* Shown right after the header so it's visible without scrolling —
            searching for a trip is the primary action on this screen. */}
        <TripSearchCard />

        {/* ── Soft Gate Phone Verification Banner ── */}
        {isPhoneUnverified && (
          <View className="mx-5 mt-1 bg-amber-50 border border-amber-200 rounded-2xl p-3.5 flex-row items-center shadow-sm">
            <View className="w-9 h-9 rounded-full bg-amber-100 items-center justify-center mr-3">
              <ShieldAlert size={20} color="#d97706" />
            </View>
            <View className="flex-1 mr-2">
              <Text className="text-xs font-bold text-amber-900">Chưa xác thực số điện thoại</Text>
              <Text className="text-[11px] text-amber-700 mt-0.5">
                Xác thực để đặt chuyến hoặc đăng chuyến xe.
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => router.push('/verify-phone')}
              className="bg-amber-500 px-3 py-1.5 rounded-lg active:bg-amber-600"
            >
              <Text className="text-white font-bold text-xs">Xác thực</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ── 3. Fixed Routes Card ── */}
        <View className="mx-5 mt-4 bg-white rounded-2xl px-4 py-3.5 border border-gray-100 shadow-sm mb-8">
          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center">
              <CalendarDays size={16} color="#374151" />
              <Text className="text-sm font-bold text-gray-800 ml-2">Lịch trình cố định</Text>
            </View>
            <TouchableOpacity
              onPress={() => router.push('/fixed-schedules')}
              className="flex-row items-center"
              accessibilityRole="button"
              accessibilityLabel="Quản lý lịch trình cố định"
            >
              <Text className="text-emerald-500 font-semibold text-xs mr-0.5">Quản lý lịch</Text>
              <ChevronRight size={14} color="#10b981" />
            </TouchableOpacity>
          </View>

          <View className="flex-row">
            <View className="flex-1 bg-gray-50 rounded-xl p-3 mr-2">
              <Text className="text-xs font-bold text-gray-800 mb-1" numberOfLines={1}>
                Sáng đi học / đi làm
              </Text>
              <Text className="text-[11px] text-gray-400">07:00 · T2, T3, T4, T5, T6</Text>
            </View>

            <View className="flex-1 bg-gray-50 rounded-xl p-3 ml-2">
              <Text className="text-xs font-bold text-gray-800 mb-1" numberOfLines={1}>
                Chiều về nhà
              </Text>
              <Text className="text-[11px] text-gray-400">17:30 · T2, T3</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
