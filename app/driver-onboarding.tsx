import React, { useEffect, useState } from 'react';
import { BackHandler, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { RefreshCw } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';
import { LoadingState } from '@/components/ui/states';
import { useAuth } from '@/context/auth.context';
import { useDriverKyc } from '@/hooks/use-driver-kyc';
import {
  checklistNeedsAction,
  registrationChecklist,
  type ChecklistKey,
  type OnboardingStep,
} from '@/lib/driver-kyc';
import { notifyDialog } from '@/lib/dialog';
import { RequirementsCheck } from '@/components/driver-kyc/requirements-check';
import { RegistrationChecklist } from '@/components/driver-kyc/registration-checklist';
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

const STEP_TITLE: Partial<Record<OnboardingStep, string>> = {
  profile: 'Thông tin tài xế',
  identity: 'Căn cước công dân',
  license: 'Giấy phép lái xe',
  vehicle: 'Phương tiện & cà-vẹt',
};

/**
 * Driver registration and KYC, one screen whose view follows the driver's state:
 * - no profile yet → ① requirements check ("Bạn đã có đủ…?"), then the profile step;
 * - registering (not approved) → ② checklist with progress; each part opens its own step and
 *   returns to the checklist; ⑤ a review timeline once everything is submitted;
 * - approved driver → the documents & vehicles hub.
 * A `?step=` deep link opens a single step and goes back when it is done.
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

  // Android back inside a registration step returns to the checklist instead of leaving.
  const inStep = Boolean(activeTarget) && !params.step;
  useEffect(() => {
    if (!inStep) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setActiveTarget(null);
      return true;
    });
    return () => sub.remove();
  }, [inStep]);

  if (initialLoading) {
    return (
      <SafeAreaView className="flex-1 bg-canvas items-center justify-center">
        <LoadingState message="Đang tải hồ sơ tài xế..." />
      </SafeAreaView>
    );
  }

  const currentStep: OnboardingStep | null = activeTarget?.step ?? null;
  const isSingleStep = Boolean(activeTarget?.single);
  const view: 'step' | 'requirements' | 'checklist' | 'hub' = currentStep
    ? 'step'
    : !summary.hasProfile
      ? 'requirements'
      : !summary.isDriverApproved
        ? 'checklist'
        : 'hub';
  const showHub = view === 'hub';

  const leave = () => {
    if (typeof router.canGoBack === 'function' && router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  };

  const handleBack = () => {
    if (view === 'step' && !params.step) {
      setActiveTarget(null);
      return;
    }
    leave();
  };

  // After a step is submitted, show the checklist so the driver sees their progress.
  const advance = () => {
    if (isSingleStep && params.step && router.canGoBack()) {
      router.back();
      return;
    }
    setActiveTarget(null);
  };

  const openDocument = (type: 'identity' | 'license') => {
    const doc = type === 'identity' ? summary.identity : summary.license;
    if (!doc) return;
    router.push({
      pathname: '/driver-document',
      params: {
        type,
        id: doc.id,
        ...(doc.licenseClass ? { licenseClass: doc.licenseClass } : {}),
      },
    });
  };

  const openChecklistItem = (key: ChecklistKey) => {
    const item = registrationChecklist(summary).items.find((i) => i.key === key);
    const needsAction = !item || checklistNeedsAction(item.status);
    if (key === 'profile') return setActiveTarget({ step: 'profile' });
    if (key === 'identity' || key === 'license') {
      return needsAction ? setActiveTarget({ step: key }) : openDocument(key);
    }
    if (needsAction) {
      const rejected = summary.vehicles.find((v) => v.verificationStatus === 'REJECTED');
      const unsent = summary.vehicles.find((v) => v.verificationStatus === 'NOT_SUBMITTED');
      return setActiveTarget({ step: 'vehicle', vehicleId: unsent ? undefined : rejected?.id });
    }
    notifyDialog(
      item?.status === 'PENDING' ? 'Xe đang chờ duyệt cà-vẹt' : 'Xe đã được duyệt',
      item?.status === 'PENDING'
        ? 'Chúng tôi sẽ báo kết quả qua thông báo.'
        : 'Bạn có thể quản lý xe trong Hồ sơ tài xế sau khi tài khoản được kích hoạt.',
    );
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
    : view === 'step'
      ? isSingleStep && params.step
        ? 'Cập nhật hồ sơ tài xế'
        : (STEP_TITLE[currentStep!] ?? 'Đăng ký tài xế')
      : 'Đăng ký tài xế';

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <ScreenHeader
        title={headerTitle}
        onBack={handleBack}
        right={
          showHub || view === 'checklist' ? (
            <Pressable
              onPress={() => void refetch()}
              accessibilityRole="button"
              accessibilityLabel="Làm mới hồ sơ"
              className="w-11 h-11 items-center justify-center"
            >
              <Icon icon={RefreshCw} size="md" tone="primary" />
            </Pressable>
          ) : undefined
        }
      />

      {!user?.isPhoneVerified ? (
        <PhoneRequired onVerify={() => router.push('/verify-phone')} />
      ) : view === 'requirements' ? (
        <RequirementsCheck
          onReady={() => setActiveTarget({ step: 'profile' })}
          onNotReady={leave}
        />
      ) : view === 'checklist' ? (
        <RegistrationChecklist
          summary={summary}
          refreshing={refreshing && !initialLoading}
          onRefresh={() => void refetch()}
          onOpen={openChecklistItem}
        />
      ) : showHub ? (
        <DriverKycHub
          profile={profile}
          summary={summary}
          refreshing={refreshing && !initialLoading}
          onRefresh={() => void refetch()}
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
          {currentStep === 'profile' && (
            <ProfileStep profile={profile} onDone={advance} onBack={handleBack} />
          )}
          {currentStep === 'identity' && (
            <DocumentStep
              key="identity"
              type="IDENTITY_CARD"
              previous={summary.identity}
              update={activeTarget?.mode === 'update'}
              onDone={advance}
              onBack={handleBack}
            />
          )}
          {currentStep === 'license' && (
            <DocumentStep
              key={`license-${targetLicense?.id ?? 'new'}`}
              type="DRIVER_LICENSE"
              previous={targetLicense}
              update={activeTarget?.mode === 'update'}
              onDone={advance}
              onBack={handleBack}
            />
          )}
          {currentStep === 'vehicle' && (
            <VehicleStep
              licenseClass={summary.license?.licenseClass}
              licenseClasses={summary.licenses}
              existingVehicle={resubmitVehicle}
              requireConsent={!isSingleStep && !summary.isDriverApproved && !resubmitVehicle}
              onDone={advance}
              onBack={handleBack}
            />
          )}
        </>
      )}
    </SafeAreaView>
  );
}
