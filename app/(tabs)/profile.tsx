import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useUser, useClerk } from '@clerk/clerk-expo';
import { useRouter } from 'expo-router';
import {
  User,
  ShieldCheck,
  Car,
  Sliders,
  LogOut,
  ChevronRight,
  Star,
  Phone,
  Mail,
} from 'lucide-react-native';

export default function ProfileScreen() {
  const { user } = useUser();
  const { signOut } = useClerk();
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      await signOut();
      router.replace('/(auth)/sign-in');
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  const fullName =
    user?.fullName ||
    user?.firstName ||
    user?.emailAddresses?.[0]?.emailAddress?.split('@')[0] ||
    'Người dùng RouteShare';
  const email = user?.emailAddresses?.[0]?.emailAddress || 'Chưa cập nhật email';
  const phone = user?.phoneNumbers?.[0]?.phoneNumber || 'Chưa cập nhật số ĐT';
  const hasRealImage = Boolean(user?.hasImage);
  const avatarUrl = hasRealImage ? user?.imageUrl : null;

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1">
        {/* Profile Card Header */}
        <View className="bg-white px-6 pt-6 pb-6 border-b border-gray-100">
          <View className="flex-row items-center">
            {avatarUrl ? (
              <Image
                source={{ uri: avatarUrl }}
                className="w-16 h-16 rounded-full bg-gray-200"
              />
            ) : (
              <View className="w-16 h-16 rounded-full bg-emerald-500 items-center justify-center shadow-sm">
                <Text className="text-white text-2xl font-bold">
                  {fullName.trim().charAt(0).toUpperCase()}
                </Text>
              </View>
            )}

            <View className="ml-4 flex-1">
              <Text className="text-lg font-bold text-gray-900">{fullName}</Text>
              <View className="flex-row items-center mt-1">
                <Mail size={12} color="#9ca3af" />
                <Text className="text-xs text-gray-500 ml-1.5">{email}</Text>
              </View>
              {phone !== 'Chưa cập nhật số ĐT' && (
                <View className="flex-row items-center mt-0.5">
                  <Phone size={12} color="#9ca3af" />
                  <Text className="text-xs text-gray-500 ml-1.5">{phone}</Text>
                </View>
              )}
            </View>
          </View>

          {/* Rating Badges */}
          <View className="flex-row mt-5 pt-4 border-t border-gray-100 justify-around">
            <View className="items-center">
              <View className="flex-row items-center">
                <Star size={14} color="#f59e0b" fill="#f59e0b" />
                <Text className="font-bold text-sm text-gray-800 ml-1">5.0</Text>
              </View>
              <Text className="text-[11px] text-gray-400 mt-0.5">Uy tín Tài xế</Text>
            </View>

            <View className="w-[1px] h-8 bg-gray-200" />

            <View className="items-center">
              <View className="flex-row items-center">
                <Star size={14} color="#f59e0b" fill="#f59e0b" />
                <Text className="font-bold text-sm text-gray-800 ml-1">5.0</Text>
              </View>
              <Text className="text-[11px] text-gray-400 mt-0.5">Uy tín Hành khách</Text>
            </View>
          </View>
        </View>

        {/* Menu Section */}
        <View className="px-6 mt-6">
          <Text className="text-xs font-bold uppercase text-gray-400 mb-2 ml-1">
            Hồ sơ & Thiết lập
          </Text>

          <View className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
            {/* Preferences */}
            <TouchableOpacity className="flex-row items-center p-4 border-b border-gray-100 active:bg-gray-50">
              <View className="w-8 h-8 rounded-full bg-emerald-50 items-center justify-center mr-3">
                <Sliders size={18} color="#10b981" />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-semibold text-gray-800">
                  Sở thích đi xe
                </Text>
                <Text className="text-[11px] text-gray-400">
                  Trò chuyện, âm nhạc, hút thuốc, thú cưng
                </Text>
              </View>
              <ChevronRight size={18} color="#9ca3af" />
            </TouchableOpacity>

            {/* Vehicles */}
            <TouchableOpacity className="flex-row items-center p-4 border-b border-gray-100 active:bg-gray-50">
              <View className="w-8 h-8 rounded-full bg-blue-50 items-center justify-center mr-3">
                <Car size={18} color="#3b82f6" />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-semibold text-gray-800">
                  Phương tiện của tôi
                </Text>
                <Text className="text-[11px] text-gray-400">
                  Quản lý ôtô 4 chỗ, 7 chỗ, xe máy
                </Text>
              </View>
              <ChevronRight size={18} color="#9ca3af" />
            </TouchableOpacity>

            {/* Verifications */}
            <TouchableOpacity className="flex-row items-center p-4 active:bg-gray-50">
              <View className="w-8 h-8 rounded-full bg-purple-50 items-center justify-center mr-3">
                <ShieldCheck size={18} color="#8b5cf6" />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-semibold text-gray-800">
                  Xác thực tài khoản & Giấy tờ
                </Text>
                <Text className="text-[11px] text-gray-400">
                  CCCD, Bằng lái xe, Cà-vẹt xe
                </Text>
              </View>
              <ChevronRight size={18} color="#9ca3af" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Sign Out Button */}
        <View className="px-6 mt-8 mb-12">
          <TouchableOpacity
            onPress={handleSignOut}
            className="flex-row items-center justify-center bg-red-50 border border-red-200 py-3.5 rounded-xl active:bg-red-100"
          >
            <LogOut size={18} color="#ef4444" />
            <Text className="text-red-600 font-bold text-sm ml-2">
              Đăng xuất tài khoản
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
