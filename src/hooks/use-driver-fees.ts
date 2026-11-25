import { gql } from '@apollo/client';
import { useMutation, useQuery } from '@apollo/client/react';

export const FEE_WALLET = gql`
  query MyDriverFeeWallet($page: Int!) {
    myDriverFeeWallet(page: $page) {
      balance
      suggestedTopup
      lowBalance
      publishMode
      effectiveAt
      receivingAccount {
        bankName
        accountHolder
        accountNumber
      }
      pendingTopup {
        id
        amount
        createdAt
      }
      entries {
        id
        kind
        amount
        createdAt
        note
      }
    }
  }
`;
export const REQUEST_FEE_TOPUP = gql`
  mutation RequestDriverFeeTopup($amount: String!) {
    requestDriverFeeTopup(amount: $amount) {
      id
      amount
      createdAt
    }
  }
`;
export const FEE_REPORT = gql`
  query MyDriverFeeReport($period: FeePeriod!, $date: DateTime!) {
    myDriverFeeReport(period: $period, date: $date) {
      start
      end
      cash
      transfer
      other
      unpaid
      fees
      net
      topups
      buckets {
        start
        cash
        transfer
        other
      }
    }
  }
`;
export const FEE_PERIODS = { day: 'Ngày', week: 'Tuần', month: 'Tháng', quarter: 'Quý' };
export const FEE_KINDS: Record<string, string> = {
  TOP_UP: 'Nạp phí',
  BOOKING_FEE: 'Trừ phí chuyến',
  ADJUSTMENT: 'Điều chỉnh',
};
export const FEE_METRICS = {
  cash: 'Đã thu tiền mặt',
  transfer: 'Đã thu VietQR',
  other: 'Đã thu (chưa rõ phương thức)',
  unpaid: 'Cước chưa thu',
  fees: 'Phí đã trừ',
  net: 'Thu nhập sau phí nền tảng',
  topups: 'Đã nạp vào ví phí',
};
export type FeeBucket = Record<'start' | 'cash' | 'transfer' | 'other', string>;
export type DriverFeeReport = Record<keyof typeof FEE_METRICS | 'start' | 'end', string> & {
  buckets: FeeBucket[];
};
export type DriverFeeWallet = {
  balance: string;
  suggestedTopup: string;
  lowBalance: boolean;
  publishMode: number;
  effectiveAt: string | null;
  receivingAccount?: { bankName: string; accountHolder: string; accountNumber: string };
  pendingTopup?: { id: string; amount: string };
  entries: { id: string; kind: string; amount: string; createdAt: string; note?: string }[];
};
export function useDriverFeeWallet(page = 1) {
  return useQuery<{ myDriverFeeWallet: DriverFeeWallet }>(FEE_WALLET, {
    variables: { page },
    fetchPolicy: 'cache-and-network',
  });
}
export function useRequestFeeTopup() {
  return useMutation(REQUEST_FEE_TOPUP);
}
export function useDriverFeeReport(period: keyof typeof FEE_PERIODS, date: string) {
  return useQuery<{ myDriverFeeReport: DriverFeeReport }>(FEE_REPORT, {
    variables: { period, date },
    fetchPolicy: 'cache-and-network',
  });
}
