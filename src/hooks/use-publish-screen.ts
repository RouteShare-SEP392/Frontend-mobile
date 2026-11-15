import { useQuery } from '@apollo/client/react';
import { ME_QUERY, type MeQueryResult } from '@/graphql/queries/user.queries';
import { useDriverKyc } from '@/hooks/use-driver-kyc';
import { usePublishEligibility } from '@/hooks/use-publish-eligibility';
import { usePublishTrip } from '@/hooks/use-publish-trip';
import { useEmergencyContactsStore } from '@/stores/use-emergency-contacts-store';

/** Coordinates eligibility, KYC status, emergency contact gating, and wizard state for PublishScreen. */
export function usePublishScreen() {
  const hasEmergencyContact = useEmergencyContactsStore((s) => s.contacts.length > 0);
  const {
    data,
    loading,
    refetch: refetchMe,
  } = useQuery<MeQueryResult>(ME_QUERY, { fetchPolicy: 'cache-first' });

  const {
    profile,
    summary,
    vehicles,
    loadingVehicles,
    refetch: refetchKyc,
    refreshing,
  } = useDriverKyc();

  const eligibility = usePublishEligibility(refetchKyc, profile?.suspendedUntil);
  const wizard = usePublishTrip(vehicles, loadingVehicles, eligibility.revalidate);

  const user = data?.me;
  const isDriverApproved = user?.isDriverApproved === true;
  const isPendingReview =
    !isDriverApproved &&
    summary.hasProfile &&
    (summary.profileStatus === 'PENDING' ||
      summary.identityStatus === 'PENDING' ||
      summary.licenseStatus === 'PENDING');
  const isRejected = !isDriverApproved && summary.profileStatus === 'REJECTED';

  const refreshStatus = () => {
    void refetchMe();
    void refetchKyc();
  };

  return {
    user,
    loading,
    profile,
    summary,
    refreshing,
    eligibility,
    wizard,
    hasEmergencyContact,
    isDriverApproved,
    isPendingReview,
    isRejected,
    refreshStatus,
  };
}
