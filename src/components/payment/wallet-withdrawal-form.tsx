import { gql } from '@apollo/client';
import { useMutation, useQuery } from '@apollo/client/react';
import { randomUUID } from 'expo-crypto';
import { useFocusEffect } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Pressable, Text, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/primitives';

const HISTORY = gql`
  query WalletWithdrawals {
    appSettings {
      walletMinWithdrawalVnd
    }
    myWalletWithdrawals {
      id
      amountVnd
      status
    }
  }
`;
const REQUEST = gql`
  mutation RequestWalletWithdrawal($requestId: ID!, $bankAccountId: ID!, $amount: String!) {
    requestWalletWithdrawal(
      clientRequestId: $requestId
      bankAccountId: $bankAccountId
      amountVnd: $amount
    ) {
      id
      amountVnd
      status
    }
  }
`;
type Withdrawal = {
  id: string;
  amountVnd: string;
  status: 'QUEUED' | 'PROCESSING' | 'SUCCEEDED' | 'FAILED';
};
type Draft = { requestId: string; bankAccountId: string; amount: string };
type Destination = { id: string; bankName: string; lastFour: string; accountHolder: string };
const statuses = {
  QUEUED: 'Đang chờ xử lý',
  PROCESSING: 'Đang xử lý',
  SUCCEEDED: 'Thành công',
  FAILED: 'Thất bại',
};
const money = (amount: string | number) => BigInt(amount).toLocaleString('vi-VN');

export function WalletWithdrawalForm({
  ownerId,
  availableVnd,
  destinations,
  refreshWallet,
}: {
  ownerId: string;
  availableVnd: string;
  destinations: Destination[];
  refreshWallet: () => Promise<unknown>;
}) {
  const key = `wallet.withdrawal.${ownerId}`;
  const history = useQuery<{
    appSettings: { walletMinWithdrawalVnd: number };
    myWalletWithdrawals: Withdrawal[];
  }>(HISTORY, { fetchPolicy: 'no-cache' });
  const [request] = useMutation<{ requestWalletWithdrawal: Withdrawal }>(REQUEST);
  const [draft, setDraft] = useState<Draft>();
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [bankId, selectBank] = useState('');
  const [amount, setAmount] = useState('');
  const [review, setReview] = useState(false);
  const running = useRef(false);
  const selected = destinations.find(({ id }) => id === (draft?.bankAccountId ?? bankId));
  const minimum = history.data?.appSettings.walletMinWithdrawalVnd;
  const entered = /^[1-9]\d{0,11}$/.test(amount) ? BigInt(amount) : 0n;
  const exceedsBalance = entered > BigInt(availableVnd);
  const valid = selected && minimum !== undefined && entered >= BigInt(minimum) && !exceedsBalance;

  useEffect(() => {
    let mounted = true;
    void SecureStore.getItemAsync(key)
      .then((saved) => {
        if (!mounted) return;
        if (saved) setDraft(JSON.parse(saved) as Draft);
        setReady(true);
      })
      .catch(() => {
        if (mounted) setError('Chưa thể đọc yêu cầu rút đã lưu.');
      });
    return () => {
      mounted = false;
    };
  }, [key]);

  const refetch = history.refetch;
  const hasPending = history.data?.myWalletWithdrawals.some(
    ({ status }) => status === 'QUEUED' || status === 'PROCESSING',
  );
  const refresh = useCallback(async () => {
    await Promise.all([refetch(), refreshWallet()]);
  }, [refetch, refreshWallet]);

  useFocusEffect(
    useCallback(() => {
      let stopped = false;
      let attempts = 0;
      let timer: ReturnType<typeof setTimeout>;
      const sync = async () => {
        clearTimeout(timer);
        await refresh().catch(() => {});
        if (!stopped && hasPending && AppState.currentState === 'active' && ++attempts < 6) {
          timer = setTimeout(() => void sync(), 10000);
        }
      };
      void sync();
      const subscription = AppState.addEventListener('change', (state) => {
        clearTimeout(timer);
        if (state === 'active') {
          attempts = 0;
          void sync();
        }
      });
      return () => {
        stopped = true;
        clearTimeout(timer);
        subscription.remove();
      };
    }, [hasPending, refresh]),
  );

  async function confirm() {
    if (running.current || (!draft && !valid)) return;
    running.current = true;
    setBusy(true);
    setError('');
    const next = draft ?? { requestId: randomUUID(), bankAccountId: bankId, amount };
    try {
      await SecureStore.setItemAsync(key, JSON.stringify(next));
      setDraft(next);
      const { data } = await request({ variables: next });
      if (!data?.requestWalletWithdrawal) throw new Error();
      await SecureStore.deleteItemAsync(key);
      setDraft(undefined);
      setReview(false);
      setAmount('');
      await refresh().catch(() => setError('Đã gửi yêu cầu. Chưa thể tải lại trạng thái ví.'));
    } catch (cause) {
      setError(
        cause instanceof Error && cause.message.includes('Tính năng rút tiền chưa mở')
          ? 'Tính năng rút tiền chưa mở.'
          : 'Chưa xác nhận được yêu cầu. Thử lại để kiểm tra cùng giao dịch.',
      );
    } finally {
      running.current = false;
      setBusy(false);
    }
  }

  return (
    <View className="gap-3 rounded-2xl border border-border bg-surface p-4">
      <Text className="text-lg font-semibold text-ink">Rút tiền</Text>
      {minimum !== undefined && <Text className="text-muted">Tối thiểu {money(minimum)} xu</Text>}
      {destinations.length === 0 && !draft && (
        <Text className="text-muted">Thêm tài khoản nhận đã xác minh để rút tiền.</Text>
      )}
      {!draft &&
        !review &&
        destinations.map((bank) => (
          <Pressable
            key={bank.id}
            accessibilityRole="radio"
            accessibilityState={{ checked: bankId === bank.id }}
            onPress={() => selectBank(bank.id)}
            className={`gap-1 rounded-xl border p-3 ${bankId === bank.id ? 'border-primary bg-primary-soft' : 'border-border'}`}
          >
            <Text className="font-semibold text-ink">
              {bank.bankName} · •••• {bank.lastFour}
            </Text>
            <Text className="text-muted">{bank.accountHolder}</Text>
          </Pressable>
        ))}
      {!draft && !review && destinations.length > 0 && (
        <>
          <Field
            label="Số xu muốn rút"
            value={amount}
            keyboardType="number-pad"
            maxLength={12}
            onChangeText={(value) => setAmount(value.replace(/\D/g, ''))}
          />
          {exceedsBalance && <Text className="text-danger">Số dư khả dụng không đủ.</Text>}
          <Button disabled={!valid || !ready} onPress={() => setReview(true)}>
            Xem lại yêu cầu
          </Button>
        </>
      )}
      {(review || draft) && (
        <>
          {selected && (
            <Text className="text-ink">
              {selected.accountHolder} · {selected.bankName} · •••• {selected.lastFour}
            </Text>
          )}
          <Text className="font-semibold text-ink">
            Tiền thực nhận {money(draft?.amount ?? amount)} đ
          </Text>
          <Button loading={busy} onPress={() => void confirm()}>
            {draft && !busy ? 'Kiểm tra hoặc gửi lại' : 'Xác nhận rút tiền'}
          </Button>
          {!draft && (
            <Button variant="ghost" onPress={() => setReview(false)}>
              Quay lại
            </Button>
          )}
        </>
      )}
      {error ? (
        <Text accessibilityRole="alert" className="text-danger">
          {error}
        </Text>
      ) : null}
      {(history.data?.myWalletWithdrawals ?? []).map((item) => (
        <View key={item.id} className="gap-1 border-t border-border pt-3">
          <Text className="font-semibold text-ink">{money(item.amountVnd)} xu</Text>
          <Text className="text-muted">{statuses[item.status]}</Text>
        </View>
      ))}
      <Button
        variant="outline"
        onPress={() => void refresh().catch(() => setError('Chưa thể tải trạng thái rút tiền.'))}
      >
        Cập nhật trạng thái
      </Button>
    </View>
  );
}
