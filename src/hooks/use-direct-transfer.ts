import { gql } from '@apollo/client';
import { useMutation, useQuery } from '@apollo/client/react';

type Account = { bankBin: string; accountNumber: string; accountHolder: string; enabled: boolean };
type Bank = { bin: string; name: string };
type Transfer = {
  bankBin: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  amount: string;
  reference: string;
  qrPayload: string;
};

const SETTINGS = gql`
  query ReceivingSettings {
    receivingBanks {
      bin
      name
    }
    myReceivingAccount {
      bankBin
      accountNumber
      accountHolder
      enabled
    }
  }
`;
const SAVE = gql`
  mutation SaveReceivingAccount($input: ReceivingAccountInput!) {
    saveReceivingAccount(input: $input) {
      bankBin
      accountNumber
      accountHolder
      enabled
    }
  }
`;
const STATUS = gql`
  query BookingTransferStatus($bookingId: ID!) {
    bookingTransferStatus(bookingId: $bookingId) {
      available
      reference
    }
  }
`;
const OPEN = gql`
  mutation OpenBookingTransfer($bookingId: ID!) {
    openBookingTransfer(bookingId: $bookingId) {
      bankBin
      bankName
      accountNumber
      accountHolder
      amount
      reference
      qrPayload
    }
  }
`;
export const CONFIRM_BOOKING_TRANSFER = gql`
  mutation ConfirmBookingTransfer($bookingId: ID!) {
    confirmBookingTransfer(bookingId: $bookingId) {
      bookingId
      collectionState
    }
  }
`;

export function useReceivingSettings() {
  const query = useQuery<{ receivingBanks: Bank[]; myReceivingAccount: Account | null }>(SETTINGS, {
    fetchPolicy: 'no-cache',
  });
  const [save, state] = useMutation<{ saveReceivingAccount: Account }, { input: Account }>(SAVE, {
    fetchPolicy: 'no-cache',
  });
  return { query, save, saving: state.loading };
}

export function useDirectTransfer(bookingId: string, enabled: boolean) {
  const variables = { bookingId };
  const status = useQuery<{ bookingTransferStatus: { available: boolean; reference?: string } }>(
    STATUS,
    { variables, skip: !enabled, fetchPolicy: 'no-cache' },
  );
  const [open, state] = useMutation<{ openBookingTransfer: Transfer }>(OPEN, {
    fetchPolicy: 'no-cache',
  });
  return { status, open: () => open({ variables }), opening: state.loading };
}
