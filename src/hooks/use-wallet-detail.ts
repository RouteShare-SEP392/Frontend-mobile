import { gql } from '@apollo/client';
import { useApolloClient, useMutation, useQuery } from '@apollo/client/react';
import { useCallback } from 'react';
import { useAuth } from '@/context/auth.context';

const WALLET = gql`
  query WalletOverview($withProfile: Boolean!) {
    appSettings {
      walletMinPublicationBalanceVnd
    }
    myDriverWallet {
      availableVnd
      heldVnd
      withdrawnVnd
      depositedVnd
    }
    myDriverProfile @include(if: $withProfile) {
      verificationStatus
      verifications {
        type
        status
      }
    }
  }
`;
const BANKS = gql`
  query WalletBankDetails {
    receivingBanks {
      bin
      name
    }
    myWalletBankAccounts {
      id
      bankBin
      lastFour
      accountHolder
      status
    }
  }
`;
const OPEN = gql`
  mutation OpenDriverWallet {
    openDriverWallet {
      availableVnd
      heldVnd
      withdrawnVnd
      depositedVnd
    }
  }
`;
const ADD = gql`
  mutation AddWalletBank($bankBin: String!, $accountNumber: String!, $accountHolder: String!) {
    submitWalletBankAccount(
      bankBin: $bankBin
      accountNumber: $accountNumber
      accountHolder: $accountHolder
    ) {
      id
    }
  }
`;
const LOOKUP = gql`
  mutation LookupWalletBankBeneficiary($bankBin: String!, $accountNumber: String!) {
    lookupWalletBankBeneficiary(bankBin: $bankBin, accountNumber: $accountNumber)
  }
`;

export type Balance = {
  availableVnd: string;
  heldVnd: string;
  withdrawnVnd: string;
  depositedVnd: string;
};
type Profile = { verificationStatus: string; verifications: { type: string; status: string }[] };
type BankDetails = {
  receivingBanks: { bin: string; name: string }[];
  myWalletBankAccounts: {
    id: string;
    bankBin: string;
    lastFour: string;
    accountHolder: string;
    status: string;
  }[];
};

export function useWalletOverview() {
  const client = useApolloClient();
  // A locked account can read its wallet but not its driver profile.
  const locked = useAuth().user?.status === 'SUSPENDED';
  const walletQuery = useQuery<{
    appSettings: { walletMinPublicationBalanceVnd: number };
    myDriverWallet: Balance | null;
    myDriverProfile?: Profile | null;
  }>(WALLET, { variables: { withProfile: !locked }, fetchPolicy: 'no-cache' });
  const wallet = walletQuery.data?.myDriverWallet;
  const [open, opening] = useMutation<{ openDriverWallet: Balance }>(OPEN, {
    fetchPolicy: 'no-cache',
  });
  const refetchWallet = walletQuery.refetch;
  const refreshWallet = useCallback(async () => {
    await Promise.all([refetchWallet(), client.refetchQueries({ include: ['WalletHistory'] })]);
  }, [client, refetchWallet]);
  return { walletQuery, wallet, locked, open, opening, refreshWallet };
}

export function useWalletBankAccounts() {
  const query = useQuery<BankDetails>(BANKS, { fetchPolicy: 'no-cache' });
  const [add, saving] = useMutation<{ submitWalletBankAccount: { id: string } }>(ADD, {
    fetchPolicy: 'no-cache',
  });
  const [lookup, looking] = useMutation<{ lookupWalletBankBeneficiary: string }>(LOOKUP, {
    fetchPolicy: 'no-cache',
  });
  return { query, add, saving, lookup, looking };
}
