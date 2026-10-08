import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Redirect, useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useDriverKyc } from '@/hooks/use-driver-kyc';
import { VehicleStep } from '@/components/driver-kyc/vehicle-step';
import { colors } from '@/theme/colors';

/** Add another vehicle later on — same form as the onboarding vehicle step. */
export default function AddVehicleScreen() {
  const router = useRouter();
  const { summary, initialLoading } = useDriverKyc();

  if (initialLoading) {
    return (
      <SafeAreaView className="flex-1 bg-canvas items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  // The backend rejects vehicles without a driver profile — start the wizard instead.
  if (!summary.hasProfile) return <Redirect href="/driver-onboarding" />;

  const handleDone = () =>
    Alert.alert('Đã gửi', 'Phương tiện đã được gửi và đang chờ duyệt cà-vẹt.', [
      { text: 'OK', onPress: () => router.back() },
    ]);

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <View className="flex-row items-center px-4 py-3 bg-white border-b border-gray-100">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-canvas items-center justify-center mr-2 active:bg-gray-100"
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
        >
          <ChevronLeft size={22} color={colors.text} />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-ink flex-1">Thêm phương tiện</Text>
      </View>
      <VehicleStep
        licenseClass={summary.license?.licenseClass}
        licenseClasses={summary.licenses}
        onDone={handleDone}
      />
    </SafeAreaView>
  );
}
