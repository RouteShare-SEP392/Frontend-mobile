import React, { useEffect, useState } from 'react';
import { BackHandler, Pressable, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { RefreshCw } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';
import { LoadingState } from '@/components/ui/states';
import { useAuth } from '@/context/auth.context';
import { useDriverKyc } from '@/hooks/use-driver-kyc';
import { isStepSubmitted, WIZARD_STEPS, type OnboardingStep } from '@/lib/driver-kyc';
import { OnboardingStepper } from '@/components/driver-kyc/onboarding-stepper';
import { OnboardingIntro } from '@/components/driver-kyc/onboarding-intro';
import { ProfileStep } from '@/components/driver-kyc/profile-step';
import { DocumentStep } from '@/components/driver-kyc/document-step';
import { VehicleStep } from '@/components/driver-kyc/vehicle-step';
import { DriverKycHub } from '@/components/driver-kyc/driver-kyc-hub';
import { PhoneRequired } from '@/components/driver-kyc/phone-required';
import { ScreenHeader } from '@/components/ui/screen-header';

type StepTarget = {
  step: OnboardingStep;
  vehicleId?: string;
  licenseId?: string;
  mode?: 'add' | 'update';
  single?: boolean;
};

/**
 * Unified Driver KYC & Vehicle screen:
 * - New users run through the 4-step wizard (intro → profile → CCCD → GPLX → vehicle).
 * - Once submitted (or when editing/adding items), renders the status & vehicle hub inline.
 */
export default function DriverOnboardingScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    step?: OnboardingStep;
    vehicleId?: string;
    licenseId?: string;
    mode?: 'add' | 'update';
  }>();
  const { user } = useAuth();
  const { profile, summary, initialLoading, refreshing, refetch } = useDriverKyc();

  const [activeTarget, setActiveTarget] = useState<StepTarget | null>(() =>
    params.step
      ? {
          step: params.step,
          vehicleId: params.vehicleId,
          licenseId: params.licenseId,
          mode: params.mode,
          single: true,
        }
      : null,
  );

  // Determine current view: either a specific step or the overview hub
  const currentStep: OnboardingStep | null = activeTarget
    ? activeTarget.step
    : !summary.hasProfile
      ? 'intro'
      : summary.nextStep;

  const isSingleStep = Boolean(activeTarget?.single);
  const showHub = currentStep === null || currentStep === 'done';
  const wizardIndex = currentStep ? WIZARD_STEPS.indexOf(currentStep) : -1;
  /** Full wizard (not a single step opened from the hub): back walks to the previous step. */
  const inWizard = !initialLoading && !isSingleStep && wizardIndex >= 0;

  const exit = () => {
    if (typeof router.canGoBack === 'function' && router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };
  const goHome = () => router.dismissTo('/(tabs)');

  /** Previous wizard step; the first step goes back to the intro (no profile yet) or leaves. */
  const goToPreviousStep = () => {
    if (wizardIndex > 0) {
      setActiveTarget({ step: WIZARD_STEPS[wizardIndex - 1] });
    } else if (!summary.hasProfile) {
      setActiveTarget({ step: 'intro' });
    } else {
      exit();
    }
  };

  // Android hardware back follows the same step-by-step path as the header arrow.
  useEffect(() => {
    if (!inWizard) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      goToPreviousStep();
      return true;
    });
    return () => sub.remove();
  });

  if (initialLoading) {
    return (
      <SafeAreaView className="flex-1 bg-canvas">
        <ScreenHeader title="Hồ sơ tài xế" onBack={goHome} />
        <LoadingState message="Đang tải hồ sơ tài xế..." />
      </SafeAreaView>
    );
  }

  const handleBack = () => {
    if (inWizard) {
      goToPreviousStep();
      return;
    }
    if (!showHub && activeTarget && !params.step) {
      setActiveTarget(null);
      return;
    }
    exit();
  };

  const advance = (completed: OnboardingStep) => {
    if (isSingleStep) {
      if (params.step && router.canGoBack()) {
        router.back();
      } else {
        setActiveTarget(null);
      }
      return;
    }
    // Walk forward one step at a time so steps revisited with "Quay lại" are not skipped.
    // A vehicle already sent for review is never re-created, so that step closes the wizard.
    const next = WIZARD_STEPS[WIZARD_STEPS.indexOf(completed) + 1] ?? 'done';
    if (
      next === 'done' ||
      (next === 'vehicle' &&
        (summary.licenseStatus !== 'APPROVED' || isStepSubmitted('vehicle', summary)))
    ) {
      setActiveTarget({ step: 'done' });
    } else {
      setActiveTarget({ step: next });
    }
  };

  const resubmitVehicle = activeTarget?.vehicleId
    ? (summary.vehicles.find((v) => v.id === activeTarget.vehicleId) ?? null)
    : !isSingleStep && activeTarget?.mode !== 'add'
      ? (summary.vehicles.find((v) => v.verificationStatus === 'NOT_SUBMITTED') ?? null)
      : null;

  const targetLicense =
    activeTarget?.mode === 'add'
      ? null
      : activeTarget?.licenseId
        ? (summary.licenses.find((l) => l.id === activeTarget.licenseId) ?? null)
        : summary.license;

  const headerTitle = showHub
    ? 'Hồ sơ tài xế & Phương tiện'
    : isSingleStep
      ? 'Cập nhật hồ sơ tài xế'
      : 'Đăng ký tài xế';

  return (
    <SafeAreaView className="flex-1 bg-surface" edges={['top', 'bottom']}>
      <ScreenHeader
        title={headerTitle}
        onBack={handleBack}
        right={
          showHub ? (
            <Pressable
              onPress={() => void refetch()}
              accessibilityRole="button"
              accessibilityLabel="Làm mới hồ sơ"
              className="w-11 h-11 items-center justify-center"
            >
              <Icon icon={RefreshCw} size="md" tone="primary" />
            </Pressable>
          ) : (
            <Pressable
              onPress={goHome}
              accessibilityRole="button"
              className="min-h-11 justify-center px-2"
            >
              <Text className="font-semibold text-primary">Trang chủ</Text>
            </Pressable>
          )
        }
      />

      {!user?.isPhoneVerified ? (
        <PhoneRequired onVerify={() => router.push('/verify-phone')} />
      ) : showHub ? (
        <DriverKycHub
          profile={profile}
          summary={summary}
          refreshing={refreshing && !initialLoading}
          onRefresh={() => void refetch()}
          onOpenReceivingAccount={
            profile?.verificationStatus === 'APPROVED'
              ? () => router.push('/receiving-account')
              : undefined
          }
          onOpenStep={(step, options) =>
            setActiveTarget({
              step,
              vehicleId: options?.vehicleId,
              licenseId: options?.licenseId,
              mode: options?.mode,
              single: true,
            })
          }
          onOpenDocument={(doc) =>
            router.push({
              pathname: '/driver-document',
              params: {
                type: doc.type === 'IDENTITY_CARD' ? 'identity' : 'license',
                id: doc.id,
                ...(doc.licenseClass ? { licenseClass: doc.licenseClass } : {}),
              },
            })
          }
        />
      ) : (
        <>
          {!isSingleStep && <OnboardingStepper step={currentStep} />}
          {currentStep === 'intro' && (
            <OnboardingIntro onStart={() => setActiveTarget({ step: 'profile' })} />
          )}
          {currentStep === 'profile' && (
            <ProfileStep
              profile={profile}
              inWizard={!isSingleStep}
              onDone={() => advance('profile')}
            />
          )}
          {currentStep === 'identity' && (
            <DocumentStep
              key="identity"
              type="IDENTITY_CARD"
              previous={summary.identity}
              update={activeTarget?.mode === 'update'}
              onDone={() => advance('identity')}
              onBack={inWizard ? goToPreviousStep : undefined}
            />
          )}
          {currentStep === 'license' && (
            <DocumentStep
              key={`license-${targetLicense?.id ?? 'new'}`}
              type="DRIVER_LICENSE"
              previous={targetLicense}
              update={activeTarget?.mode === 'update'}
              onDone={() => advance('license')}
              onBack={inWizard ? goToPreviousStep : undefined}
            />
          )}
          {currentStep === 'vehicle' && (
            <VehicleStep
              licenses={profile?.verifications}
              existingVehicle={resubmitVehicle}
              onDone={() => advance('vehicle')}
              onSkip={isSingleStep ? undefined : () => setActiveTarget({ step: 'done' })}
            />
          )}
        </>
      )}
    </SafeAreaView>
  );
}
