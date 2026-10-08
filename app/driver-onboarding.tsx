import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useAuth } from '@/context/auth.context';
import { useDriverKyc } from '@/hooks/use-driver-kyc';
import { getStepAfter, type OnboardingStep } from '@/lib/driver-kyc';
import { OnboardingStepper } from '@/components/driver-kyc/onboarding-stepper';
import { OnboardingIntro } from '@/components/driver-kyc/onboarding-intro';
import { ProfileStep } from '@/components/driver-kyc/profile-step';
import { DocumentStep } from '@/components/driver-kyc/document-step';
import { VehicleStep } from '@/components/driver-kyc/vehicle-step';
import { OnboardingDone } from '@/components/driver-kyc/onboarding-done';
import { PhoneRequired } from '@/components/driver-kyc/phone-required';
import { colors } from '@/theme/colors';

/**
 * "Trở thành tài xế" wizard: intro → profile → CCCD → GPLX → vehicle → done.
 *
 * Without params it resumes at the first step the backend has nothing for.
 * `?step=identity|license|profile|vehicle` opens a single step to (re)submit it
 * from the status screen; `?step=vehicle&vehicleId=…` resubmits that vehicle's
 * registration paper. Single-step mode returns to the caller when done.
 */
export default function DriverOnboardingScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    step?: OnboardingStep;
    vehicleId?: string;
    licenseId?: string;
    mode?: 'add';
  }>();
  const { user } = useAuth();
  const { profile, summary, initialLoading } = useDriverKyc();

  const isSingleStep = !!params.step;
  const [chosenStep, setChosenStep] = useState<OnboardingStep | null>(params.step ?? null);
  const step = chosenStep ?? summary.nextStep;

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/driver-profile'));

  const advance = (current: OnboardingStep) => {
    if (isSingleStep) {
      goBack();
      return;
    }
    setChosenStep(getStepAfter(current, summary));
  };

  if (initialLoading) {
    return (
      <SafeAreaView className="flex-1 bg-canvas items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
        <Text className="text-xs text-muted mt-2">Đang tải hồ sơ tài xế...</Text>
      </SafeAreaView>
    );
  }

  // Everything already submitted — the status screen is the right place.
  if (!step) return <Redirect href="/driver-profile" />;

  const resubmitVehicle = params.vehicleId
    ? (summary.vehicles.find((v) => v.id === params.vehicleId) ?? null)
    : !isSingleStep
      ? (summary.vehicles.find((v) => v.verificationStatus === 'NOT_SUBMITTED') ?? null)
      : null;

  const targetLicense =
    params.mode === 'add'
      ? null
      : params.licenseId
        ? (summary.licenses.find((l) => l.id === params.licenseId) ?? null)
        : summary.license;

  const renderStep = () => {
    if (!user?.isPhoneVerified) {
      return <PhoneRequired onVerify={() => router.push('/verify-phone')} />;
    }

    switch (step) {
      case 'intro':
        return <OnboardingIntro onStart={() => setChosenStep('profile')} />;
      case 'profile':
        return <ProfileStep profile={profile} onDone={() => advance('profile')} />;
      case 'identity':
        return (
          <DocumentStep
            key="identity"
            type="IDENTITY_CARD"
            previous={summary.identity}
            onDone={() => advance('identity')}
          />
        );
      case 'license':
        return (
          <DocumentStep
            key={`license-${targetLicense?.id ?? 'new'}`}
            type="DRIVER_LICENSE"
            previous={targetLicense}
            onDone={() => advance('license')}
          />
        );
      case 'vehicle':
        return (
          <VehicleStep
            licenseClass={summary.license?.licenseClass}
            licenseClasses={summary.licenses}
            existingVehicle={resubmitVehicle}
            onDone={() => advance('vehicle')}
            onSkip={isSingleStep ? undefined : () => setChosenStep('done')}
          />
        );
      case 'done':
        return (
          <OnboardingDone
            isApproved={summary.isDriverApproved}
            hasVehicle={summary.vehicles.length > 0}
            onViewStatus={() => router.replace('/driver-profile')}
            onGoHome={() => router.replace('/(tabs)')}
          />
        );
    }
  };

  const title = isSingleStep ? 'Cập nhật hồ sơ tài xế' : 'Đăng ký tài xế';

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <View className="flex-row items-center px-4 py-3 bg-white">
        {step !== 'done' && (
          <TouchableOpacity
            onPress={goBack}
            className="w-10 h-10 rounded-full bg-canvas items-center justify-center mr-2 active:bg-gray-100"
            accessibilityRole="button"
            accessibilityLabel="Quay lại"
          >
            <ChevronLeft size={22} color={colors.text} />
          </TouchableOpacity>
        )}
        <Text className="text-lg font-bold text-ink flex-1">{title}</Text>
      </View>
      {!isSingleStep && user?.isPhoneVerified && <OnboardingStepper step={step} />}
      {renderStep()}
    </SafeAreaView>
  );
}
