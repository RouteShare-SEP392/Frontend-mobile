import React from 'react';
import { Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Redirect, useRouter } from 'expo-router';
import { ScreenHeader } from '@/components/ui/screen-header';
import { LoadingState } from '@/components/ui/states';
import { useDriverKyc } from '@/hooks/use-driver-kyc';
import { VehicleStep } from '@/components/driver-kyc/vehicle-step';

/** Add another vehicle later on — same form as the onboarding vehicle step. */
export default function AddVehicleScreen() {
  const router = useRouter();
  const { profile, summary, initialLoading } = useDriverKyc();

  if (initialLoading) {
    return (
      <SafeAreaView className="flex-1 bg-canvas">
        <ScreenHeader title="Thêm phương tiện" />
        <LoadingState />
      </SafeAreaView>
    );
  }

  // The backend rejects vehicles without a driver profile — start the wizard instead.
  if (!summary.hasProfile) return <Redirect href="/driver-onboarding" />;

  const handleDone = () =>
    Alert.alert('Đã gửi', 'Phương tiện đã được gửi và đang chờ duyệt cà-vẹt.', [
      {
        text: 'OK',
        onPress: () => (router.canGoBack() ? router.back() : router.replace('/(tabs)')),
      },
    ]);

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <ScreenHeader title="Thêm phương tiện" />
      <VehicleStep licenses={profile?.verifications} onDone={handleDone} />
    </SafeAreaView>
  );
}
