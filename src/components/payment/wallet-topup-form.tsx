import { gql } from '@apollo/client';
import { useApolloClient } from '@apollo/client/react';
import { useFocusEffect } from 'expo-router';
import { randomUUID } from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Linking, Pressable, Text, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/primitives';

const CREATE = gql`
  mutation RequestWalletTopup($requestId: ID!, $amount: String!) {
    requestWalletTopup(clientRequestId: $requestId, amountVnd: $amount) {
      id
      state
      checkoutUrl
    }
  }
`;
const STATUS = gql`
  query MyWalletTopup($id: ID!) {
    myWalletTopup(id: $id) {
      id
      state
      checkoutUrl
    }
  }
`;
const CHECK = gql`
  mutation RequestWalletTopupCheck($id: ID!) {
    requestWalletTopupCheck(id: $id)
  }
`;

type Topup = {
  id: string;
  state:
    | 'CREATING'
    | 'CHECKOUT_UNAVAILABLE'
    | 'PENDING_PAYMENT'
    | 'CREDITED'
    | 'RECONCILIATION'
    | 'CLOSED';
  checkoutUrl: string | null;
};
type Draft = { requestId: string; amount: string; id?: string };
const labels: Record<Topup['state'], string> = {
  CREATING: 'Đang tạo yêu cầu nạp tiền.',
  CHECKOUT_UNAVAILABLE: 'Chờ thanh toán. Chưa mở được trang thanh toán cho yêu cầu này.',
  PENDING_PAYMENT: 'Đang chờ xác nhận chuyển khoản.',
  CREDITED: 'Nạp tiền thành công.',
  RECONCILIATION: 'Giao dịch đang được đối soát.',
  CLOSED: 'Yêu cầu nạp tiền đã đóng.',
};
const quickAmounts = ['10000', '20000', '50000'];
const formatAmount = (value: string) => value.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

export function WalletTopupForm({
  ownerId,
  refreshWallet,
}: {
  ownerId: string;
  refreshWallet: () => Promise<unknown>;
}) {
  const client = useApolloClient();
  const [focused, setFocused] = useState(false);
  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, []),
  );
  const storageKey = `wallet.topup.${ownerId}`;
  const [draft, setDraft] = useState<Draft>();
  const [topup, setTopup] = useState<Topup>();
  const [amount, setAmount] = useState('');
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [checkRevision, setCheckRevision] = useState(0);
  const [checking, setChecking] = useState(false);
  const inFlight = useRef(false);
  const refreshed = useRef<string | undefined>(undefined);
  const [active, setActive] = useState(AppState.currentState === 'active');
  const id = draft?.id;
  const state = topup?.state;

  useEffect(() => {
    let mounted = true;
    SecureStore.getItemAsync(storageKey)
      .then((saved) => {
        if (!mounted) return;
        if (saved) setDraft(JSON.parse(saved) as Draft);
        setReady(true);
      })
      .catch(() => {
        if (mounted) setError('Chưa thể đọc yêu cầu nạp đã lưu.');
      });
    const subscription = AppState.addEventListener('change', (next) =>
      setActive(next === 'active'),
    );
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, [storageKey]);

  useEffect(() => {
    if (
      !id ||
      !active ||
      !focused ||
      state === 'CREDITED' ||
      state === 'CLOSED' ||
      (state === 'CHECKOUT_UNAVAILABLE' && !checking)
    )
      return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    let attempts = 0;
    async function check() {
      try {
        const { data } = await client.query<{ myWalletTopup: Topup }>({
          query: STATUS,
          variables: { id },
          fetchPolicy: 'no-cache',
        });
        if (!stopped && data) {
          setTopup(data.myWalletTopup);
          if (['CREDITED', 'CLOSED'].includes(data.myWalletTopup.state)) setChecking(false);
        }
      } catch {
        // Keep the last known status while bounded background checks retry.
      }
      if (!stopped && ++attempts < 12) timer = setTimeout(check, checking ? 2500 : 5000);
      else if (!stopped && checking) setChecking(false);
    }
    void check();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [active, checkRevision, checking, client, focused, id, state]);

  useEffect(() => {
    if (!id || state !== 'CREDITED' || refreshed.current === id) return;
    refreshed.current = id;
    void refreshWallet().catch(() => setError('Đã ghi nhận khoản nạp. Chưa thể tải lại số dư.'));
  }, [id, refreshWallet, state]);

  async function run(action: () => Promise<void>) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError('');
    try {
      await action();
    } catch {
      setError('Chưa thể thực hiện thao tác. Vui lòng thử lại.');
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  async function save(next: Draft) {
    await SecureStore.setItemAsync(storageKey, JSON.stringify(next));
    setDraft(next);
  }

  async function create() {
    const next = draft ?? { requestId: randomUUID(), amount };
    await save(next);
    const { data } = await client.mutate<{ requestWalletTopup: Topup }>({
      mutation: CREATE,
      variables: { requestId: next.requestId, amount: next.amount },
      fetchPolicy: 'no-cache',
      refetchQueries: ['WalletHistory'],
    });
    if (!data?.requestWalletTopup) throw new Error();
    await save({ ...next, id: data.requestWalletTopup.id });
    setTopup(data.requestWalletTopup);
  }

  async function checkNow() {
    if (!id) return;
    if (state !== 'CREDITED' && state !== 'CLOSED') {
      await client.mutate({ mutation: CHECK, variables: { id } });
      setChecking(true);
      setCheckRevision((value) => value + 1);
    }
    const { data } = await client.query<{ myWalletTopup: Topup }>({
      query: STATUS,
      variables: { id },
      fetchPolicy: 'no-cache',
    });
    if (!data) throw new Error();
    setTopup(data.myWalletTopup);
    if (data.myWalletTopup.state === 'CREDITED' && refreshed.current === id) await refreshWallet();
  }

  async function openCheckout() {
    const url = topup?.checkoutUrl;
    if (!url || new URL(url).origin !== 'https://pay.payos.vn') throw new Error();
    await Linking.openURL(url);
  }

  return (
    <View className="gap-3 rounded-2xl border border-border bg-surface p-4">
      <Text className="text-lg font-semibold text-ink">Nạp tiền vào ví</Text>
      {!draft && (
        <>
          <Field
            label="Số tiền nạp (đ)"
            placeholder="10.000"
            value={formatAmount(amount)}
            keyboardType="number-pad"
            editable={ready && !busy}
            onChangeText={(value) =>
              setAmount(
                value
                  .replace(/\D/g, '')
                  .replace(/^0+(?=\d)/, '')
                  .slice(0, 12),
              )
            }
          />
          <View className="flex-row gap-2">
            {quickAmounts.map((value) => (
              <Pressable
                key={value}
                accessibilityRole="button"
                accessibilityState={{ selected: amount === value }}
                disabled={!ready || busy}
                onPress={() => setAmount(value)}
                className={`min-h-12 min-w-0 flex-1 items-center justify-center rounded-xl border px-1 py-2 ${amount === value ? 'border-primary bg-primary-soft' : 'border-border bg-surface'}`}
              >
                <Text className="text-center text-sm font-semibold text-primary">
                  {formatAmount(value)} đ
                </Text>
              </Pressable>
            ))}
          </View>
        </>
      )}
      {draft && (
        <Text className="text-ink">
          {formatAmount(draft.amount)} đ · {state ? labels[state] : 'Đang kiểm tra yêu cầu.'}
        </Text>
      )}
      {error ? (
        <Text accessibilityRole="alert" className="text-danger">
          {error}
        </Text>
      ) : null}
      {!id && (
        <Button
          loading={busy}
          disabled={!ready || (!draft && !/^[1-9]\d{0,11}$/.test(amount))}
          onPress={() => void run(create)}
        >
          {draft ? 'Thử lại yêu cầu' : 'Tạo mã nạp VietQR'}
        </Button>
      )}
      {state === 'PENDING_PAYMENT' && topup?.checkoutUrl && (
        <Button disabled={busy} onPress={() => void run(openCheckout)}>
          Mở trang thanh toán payOS
        </Button>
      )}
      {id && state !== 'CLOSED' && (
        <Button variant="outline" disabled={busy || checking} onPress={() => void run(checkNow)}>
          {checking ? 'Đang kiểm tra với payOS…' : 'Kiểm tra giao dịch'}
        </Button>
      )}
      {(state === 'CREDITED' || state === 'CLOSED' || state === 'CHECKOUT_UNAVAILABLE') && (
        <Button
          variant="outline"
          disabled={busy}
          onPress={() =>
            void run(async () => {
              await SecureStore.deleteItemAsync(storageKey);
              setDraft(undefined);
              setTopup(undefined);
              setAmount(state === 'CHECKOUT_UNAVAILABLE' ? (draft?.amount ?? '') : '');
            })
          }
        >
          {state === 'CHECKOUT_UNAVAILABLE' ? 'Tạo yêu cầu mới' : 'Nạp lần khác'}
        </Button>
      )}
    </View>
  );
}
