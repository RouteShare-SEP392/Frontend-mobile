import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Image, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ChevronLeft,
  Mail,
  Phone,
  User,
  Calendar,
  Info,
  RefreshCw,
  Sparkles,
} from 'lucide-react-native';
import { useProfile } from '@/hooks/use-profile';

export default function ProfileDetailScreen() {
  const router = useRouter();
  const {
    dbUser,
    profile,
    fullName,
    email,
    phone,
    avatarUrl,
    initials,
    roleLabel,
    statusLabel,
    loading,
    refetch,
  } = useProfile();

  const formattedCreatedAt = dbUser?.createdAt
    ? new Date(dbUser.createdAt).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    : 'Mới tham gia';

  const formattedDob = profile?.dateOfBirth
    ? new Date(profile.dateOfBirth).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    : 'Chưa cập nhật';

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['top', 'bottom']}>
      {/* Top App Bar */}
      <View className="flex-row items-center px-4 py-3 bg-white border-b border-gray-100">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-gray-50 items-center justify-center mr-2 active:bg-gray-100"
        >
          <ChevronLeft size={22} color="#374151" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-gray-900 flex-1">Thông tin cá nhân</Text>
        <TouchableOpacity
          onPress={() => refetch()}
          className="w-10 h-10 rounded-full bg-gray-50 items-center justify-center active:bg-gray-100"
        >
          {loading ? (
            <ActivityIndicator size="small" color="#10b981" />
          ) : (
            <RefreshCw size={18} color="#10b981" />
          )}
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 px-5 pt-5" showsVerticalScrollIndicator={false}>
        {/* Avatar & Core Identity */}
        <View className="bg-white rounded-3xl p-6 items-center border border-gray-100 shadow-sm mb-4">
          {avatarUrl ? (
            <Image
              source={{ uri: avatarUrl }}
              className="w-24 h-24 rounded-full border-4 border-emerald-50 mb-3"
            />
          ) : (
            <View className="w-24 h-24 rounded-full bg-emerald-100 items-center justify-center border-4 border-emerald-50 mb-3">
              <Text className="text-emerald-800 text-3xl font-bold">{initials}</Text>
            </View>
          )}

          <Text className="text-xl font-bold text-gray-900 text-center">{fullName}</Text>

          <View className="flex-row items-center mt-2 space-x-2">
            <View className="bg-emerald-50 px-3 py-1 rounded-full">
              <Text className="text-emerald-700 text-xs font-semibold">{roleLabel}</Text>
            </View>
            <View className="bg-blue-50 px-3 py-1 rounded-full ml-2">
              <Text className="text-blue-700 text-xs font-semibold">{statusLabel}</Text>
            </View>
          </View>
        </View>

        {/* Section 1: Thông tin liên hệ */}
        <Text className="text-xs font-bold uppercase text-gray-400 mb-2 ml-1">
          Thông tin liên hệ & Đăng nhập
        </Text>
        <View className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm mb-4">
          <View className="flex-row items-center p-4 border-b border-gray-100">
            <View className="w-9 h-9 rounded-xl bg-gray-50 items-center justify-center mr-3">
              <Mail size={18} color="#6b7280" />
            </View>
            <View className="flex-1">
              <Text className="text-xs text-gray-400">Địa chỉ Email</Text>
              <Text className="text-sm font-semibold text-gray-800 mt-0.5">{email}</Text>
            </View>
          </View>

          <View className="flex-row items-center p-4 border-b border-gray-100">
            <View className="w-9 h-9 rounded-xl bg-gray-50 items-center justify-center mr-3">
              <Phone size={18} color="#6b7280" />
            </View>
            <View className="flex-1">
              <Text className="text-xs text-gray-400">Số điện thoại</Text>
              <Text className="text-sm font-semibold text-gray-800 mt-0.5">{phone}</Text>
            </View>
          </View>

          <View className="flex-row items-center p-4">
            <View className="w-9 h-9 rounded-xl bg-gray-50 items-center justify-center mr-3">
              <User size={18} color="#6b7280" />
            </View>
            <View className="flex-1">
              <Text className="text-xs text-gray-400">Vai trò trong hệ thống</Text>
              <Text className="text-sm font-semibold text-gray-800 mt-0.5">{roleLabel}</Text>
            </View>
          </View>
        </View>

        {/* Section 2: Hồ sơ chi tiết từ PostgreSQL */}
        <Text className="text-xs font-bold uppercase text-gray-400 mb-2 ml-1">
          Hồ sơ cá nhân (PostgreSQL)
        </Text>
        <View className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm mb-4">
          <View className="flex-row items-center p-4 border-b border-gray-100">
            <View className="w-9 h-9 rounded-xl bg-gray-50 items-center justify-center mr-3">
              <Calendar size={18} color="#6b7280" />
            </View>
            <View className="flex-1">
              <Text className="text-xs text-gray-400">Ngày sinh</Text>
              <Text className="text-sm font-semibold text-gray-800 mt-0.5">{formattedDob}</Text>
            </View>
          </View>

          <View className="flex-row items-center p-4 border-b border-gray-100">
            <View className="w-9 h-9 rounded-xl bg-gray-50 items-center justify-center mr-3">
              <Sparkles size={18} color="#6b7280" />
            </View>
            <View className="flex-1">
              <Text className="text-xs text-gray-400">Giới tính</Text>
              <Text className="text-sm font-semibold text-gray-800 mt-0.5">
                {profile?.gender || 'Chưa cập nhật'}
              </Text>
            </View>
          </View>

          <View className="p-4">
            <View className="flex-row items-center mb-1">
              <Info size={16} color="#6b7280" />
              <Text className="text-xs text-gray-400 ml-1.5">Tiểu sử (Bio)</Text>
            </View>
            <Text className="text-sm text-gray-700 leading-5 mt-1">
              {profile?.bio || 'Chưa có tiểu sử giới thiệu bản thân.'}
            </Text>
          </View>
        </View>

        {/* Section 3: Định danh kỹ thuật */}
        <Text className="text-xs font-bold uppercase text-gray-400 mb-2 ml-1">
          Định danh hệ thống
        </Text>
        <View className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm mb-10">
          <View className="flex-row justify-between items-center py-1">
            <Text className="text-xs text-gray-400">Mã định danh User ID</Text>
            <Text className="text-xs font-mono text-gray-600">
              {dbUser?.id ? `${dbUser.id.substring(0, 13)}...` : 'Đang tải...'}
            </Text>
          </View>
          <View className="h-[1px] bg-gray-100 my-2" />
          <View className="flex-row justify-between items-center py-1">
            <Text className="text-xs text-gray-400">Ngày tham gia</Text>
            <Text className="text-xs font-semibold text-gray-700">{formattedCreatedAt}</Text>
          </View>
          <View className="h-[1px] bg-gray-100 my-2" />
          <View className="flex-row justify-between items-center py-1">
            <Text className="text-xs text-gray-400">Nguồn xác thực</Text>
            <Text className="text-xs font-semibold text-emerald-600">Clerk + RouteShare RDS</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
