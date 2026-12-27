import { gql } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect } from 'react';
import { AppState } from 'react-native';
import { useAuth } from '@/context/auth.context';

const ACCOUNT_LOCK = gql`
  query MyAccountLock {
    me {
      id
      status
    }
    myAccountLock {
      id
      reason
      lockedAt
    }
    myDriverWallet {
      availableVnd
    }
  }
`;

type Result = {
  me: { id: string; status: string } | null;
  myAccountLock: { id: string; reason: string; lockedAt: string | null } | null;
  myDriverWallet: { availableVnd: string } | null;
};

/** Reads the lock notice and leaves the locked state once an admin unlocks the account. */
export function useAccountLock() {
  const { user, updateUserData } = useAuth();
  const { data, loading, error, refetch } = useQuery<Result>(ACCOUNT_LOCK, {
    fetchPolicy: 'no-cache',
    notifyOnNetworkStatusChange: true,
  });
  const refresh = useCallback(() => void refetch().catch(() => {}), [refetch]);

  useFocusEffect(
    useCallback(() => {
      refresh();
      const subscription = AppState.addEventListener('change', (state) => {
        if (state === 'active') refresh();
      });
      return () => subscription.remove();
    }, [refresh]),
  );

  const latest = data?.me?.id === user?.id ? data?.me?.status : undefined;
  useEffect(() => {
    if (latest && latest !== 'SUSPENDED') updateUserData({ status: latest });
    // Only a new server answer may change the session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  return {
    lock: data?.myAccountLock,
    wallet: data?.myDriverWallet,
    loading,
    failed: Boolean(error) && !data,
    refresh,
  };
}
