import React from 'react';
import { View } from 'react-native';
import { useIsFocused, useRouter } from 'expo-router';
import { PublishEligibilityGate } from '@/components/publish/publish-eligibility-gate';
import {
  PublishOnboardingGateView,
  PublishPendingReviewView,
  PublishRejectedView,
} from '@/components/publish/publish-kyc-gates';
import { PublishSuccessView } from '@/components/publish/publish-success-view';
import { PublishSuspensionModal } from '@/components/publish/publish-suspension-modal';
import { PublishWizardPage } from '@/components/publish/publish-wizard-page';
import { usePublishScreen } from '@/hooks/use-publish-screen';

export default function PublishScreen() {
  const router = useRouter();
  const focused = useIsFocused();
  const {
    user,
    loading,
    profile,
    summary,
    refreshing,
    eligibility,
    wizard,
    isDriverApproved,
    isPendingReview,
    isRejected,
    refreshStatus,
  } = usePublishScreen();

  const openVehicleOnboarding = () =>
    router.push({ pathname: '/driver-onboarding', params: { step: 'vehicle', mode: 'add' } });
  const openDriverOnboarding = () => router.push('/driver-onboarding');

  if (eligibility.status === 'ready' && eligibility.suspended && profile?.suspendedUntil) {
    return (
      <View className="flex-1 bg-canvas">
        <View
          testID="publish-suspended-background"
          style={{ flex: 1 }}
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <PublishWizardPage wizard={wizard} onAddVehicle={openVehicleOnboarding} />
        </View>
        <PublishSuspensionModal
          visible={focused}
          suspendedUntil={profile.suspendedUntil}
          onAcknowledge={() => router.replace('/(tabs)/')}
        />
      </View>
    );
  }

  if (eligibility.status !== 'ready' && (!eligibility.hasChecked || !isDriverApproved)) {
    return (
      <PublishEligibilityGate
        checking={eligibility.status === 'checking'}
        retrySeconds={eligibility.retrySeconds}
        onRetry={() => void eligibility.refresh()}
      />
    );
  }

  if (loading && !user) {
    return <PublishEligibilityGate checking onRetry={() => void eligibility.refresh()} />;
  }

  if (isPendingReview) {
    return (
      <PublishPendingReviewView
        summary={summary}
        refreshing={refreshing}
        onRefresh={refreshStatus}
        onOpenOnboarding={openDriverOnboarding}
      />
    );
  }

  if (isRejected) {
    return (
      <PublishRejectedView
        rejectionReason={profile?.rejectionReason}
        onOpenOnboarding={openDriverOnboarding}
      />
    );
  }

  if (!isDriverApproved) {
    return <PublishOnboardingGateView onOpenOnboarding={openDriverOnboarding} />;
  }

  if (wizard.submissionSuccess) {
    return (
      <PublishSuccessView
        originLabel={wizard.origin?.label}
        destinationLabel={wizard.destination?.label}
        departureIso={wizard.departureIso}
        seatsOffered={wizard.seatsOffered}
        costPerKm={wizard.costPerKm}
        isInstantBooking={wizard.isInstantBooking}
        plateNumber={wizard.selectedVehicle?.plateNumber}
        onViewTrip={() => {
          const tripId = wizard.publishedTripId;
          wizard.clearDraft();
          if (tripId) router.push({ pathname: '/published-trip-detail', params: { id: tripId } });
          else router.push('/(tabs)/my-trips');
        }}
        onPublishAnother={wizard.clearDraft}
        onClose={wizard.resetWizard}
      />
    );
  }

  const checkingEligibility = eligibility.status !== 'ready';
  return (
    <View className="flex-1 bg-canvas">
      <View style={{ flex: 1, display: checkingEligibility ? 'none' : 'flex' }}>
        <PublishWizardPage wizard={wizard} onAddVehicle={openVehicleOnboarding} />
      </View>
      {checkingEligibility && (
        <PublishEligibilityGate
          checking={eligibility.status === 'checking'}
          retrySeconds={eligibility.retrySeconds}
          onRetry={() => void eligibility.refresh()}
        />
      )}
    </View>
  );
}
