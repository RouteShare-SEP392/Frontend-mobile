import { useQuery } from '@apollo/client/react';
import { useAuth } from '@/context/auth.context';
import { ME_QUERY, type MeQueryResult } from '@/graphql/queries/user.queries';

/**
 * Whether the current user may publish trips. Driver-only UI (the
 * "Đăng chuyến" tab, publish shortcuts) is shown only when this is true.
 */
export function useIsDriverApproved(): boolean {
  const { user, isAuthenticated } = useAuth();
  const { data } = useQuery<MeQueryResult>(ME_QUERY, {
    fetchPolicy: 'cache-and-network',
    skip: !isAuthenticated,
  });

  return (data?.me?.isDriverApproved ?? user?.isDriverApproved) === true;
}
