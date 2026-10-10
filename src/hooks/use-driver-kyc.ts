import { useCallback, useMemo } from 'react';
import { useQuery } from '@apollo/client/react';
import {
  GET_MY_DRIVER_PROFILE,
  GET_MY_VEHICLES,
  type DriverProfileData,
  type VehicleItem,
} from '@/graphql/queries/driver.queries';
import { getDriverKycSummary } from '@/lib/driver-kyc';
import { ME_QUERY } from '@/graphql/queries/user.queries';

/** Query names refetched after every KYC mutation so all driver screens stay in sync. */
export const DRIVER_KYC_REFETCH_QUERIES = ['GetMyDriverProfile', 'GetMyVehicles', 'Me'];

/** Driver profile + vehicles, reduced to what the onboarding/status screens need. */
export function useDriverKyc() {
  const profileQuery = useQuery<{ myDriverProfile: DriverProfileData | null }>(
    GET_MY_DRIVER_PROFILE,
    { fetchPolicy: 'cache-and-network' },
  );
  const vehiclesQuery = useQuery<{ myVehicles: VehicleItem[] }>(GET_MY_VEHICLES, {
    fetchPolicy: 'cache-and-network',
  });

  const profile = profileQuery.data?.myDriverProfile ?? null;
  const vehicles = vehiclesQuery.data?.myVehicles;

  const summary = useMemo(() => getDriverKycSummary(profile, vehicles), [profile, vehicles]);

  const { refetch: refetchProfile } = profileQuery;
  const { refetch: refetchVehicles } = vehiclesQuery;
  const { refetch: refetchMe } = useQuery(ME_QUERY, { fetchPolicy: 'cache-and-network' });

  const refetch = useCallback(
    () => Promise.all([refetchProfile(), refetchVehicles(), refetchMe?.()]),
    [refetchProfile, refetchVehicles, refetchMe],
  );

  return {
    profile,
    vehicles: vehicles ?? [],
    loadingVehicles: vehiclesQuery.loading && !vehiclesQuery.data,
    summary,
    // Only block the UI on the very first load — later refreshes keep showing data.
    initialLoading:
      (profileQuery.loading && !profileQuery.data) ||
      (vehiclesQuery.loading && !vehiclesQuery.data),
    refreshing: profileQuery.loading || vehiclesQuery.loading,
    error: profileQuery.error ?? vehiclesQuery.error,
    refetch,
  };
}
