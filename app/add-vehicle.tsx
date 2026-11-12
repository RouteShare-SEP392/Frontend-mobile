import React from 'react';
import { ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Redirect, useRouter } from 'expo-router';
import { ScreenHeader } from '@/components/ui/screen-header';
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
      <ScreenHeader title="Thêm phương tiện" />
      <VehicleStep
        licenseClass={summary.license?.licenseClass}
        licenseClasses={summary.licenses}
        onDone={handleDone}
      />
    </SafeAreaView>
  );
}
