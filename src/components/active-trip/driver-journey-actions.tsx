import React, { useState, useRef, useEffect } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Button } from '@/components/ui/button';
import { PaymentMethodIcon } from '@/components/fare-breakdown/payment-method-icon';
import { WalletCoin } from '@/components/payment/wallet-movement-icon';
import { useApolloClient } from '@apollo/client/react';
import { gql } from '@apollo/client';
import type { ActiveTripView } from '@/types/active-trip';
import { driverActions, JOURNEY_LABELS, type JourneyAction } from '@/lib/journey-actions';
import { journeyError } from '@/lib/journey-errors';
import { JOURNEY_MUTATIONS } from '@/graphql/mutations/journey.mutations';

const DROPOFF_PREVIEW = gql`
  query DriverDropoffPreview($bookingId: ID!) {
    dropoffCashDue(bookingId: $bookingId)
    bookingWalletDropoffCredit(bookingId: $bookingId)
  }
`;

const WALLET_DROPOFF_CREDIT = gql`
  query BookingWalletDropoffCredit($bookingId: ID!) {
    bookingWalletDropoffCredit(bookingId: $bookingId)
  }
`;

export function DriverJourneyActions({
  view,
  now,
  onRefresh,
  onComplete,
}: {
  view: ActiveTripView;
  now: number;
  onRefresh: () => Promise<unknown>;
  onComplete: () => Promise<unknown>;
}) {
  const client = useApolloClient();
  const [dialog, setDialog] = useState<JourneyAction | null>(null),
    [input, setInput] = useState(''),
    [busy, setBusy] = useState(false),
    [error, setError] = useState<string | null>(null);
  const [credited, setCredited] = useState<string | null>(null);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const lock = useRef(false);
  const next = view.milestones[0],
    actions = driverActions(view, now);
  const [walletEstimate, setWalletEstimate] = useState<{
    bookingId: string;
    credit: string | null;
    cash: string | null;
  }>();
  const quote = walletEstimate?.bookingId === next?.bookingId ? walletEstimate : undefined;
  const collectCash = quote?.cash != null && Number(quote.cash) > 0;
  const walletCredit = quote?.credit;
  const selectedBooking = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    let current = true;
    const bookingId = next?.bookingId;
    if (dialog === 'ALIGHT' && selectedBooking.current !== bookingId) {
      setDialog(null);
      return;
    }
    if (dialog === 'ALIGHT' && bookingId) {
      void client
        .query<{ bookingWalletDropoffCredit: string | null; dropoffCashDue: string | null }>({
          query: DROPOFF_PREVIEW,
          variables: { bookingId },
          fetchPolicy: 'no-cache',
        })
        .then(({ data }) => {
          if (!current) return;
          if (data?.dropoffCashDue === undefined) throw new Error();
          setWalletEstimate({
            bookingId,
            credit: data.bookingWalletDropoffCredit,
            cash: data.dropoffCashDue,
          });
        })
        .catch(() => {
          if (current) setError('Không tải được số tiền. Vui lòng đóng và mở lại.');
        });
    }
    return () => {
      current = false;
    };
  }, [client, dialog, next?.bookingId]);
  const run = async (action: JourneyAction) => {
    if (lock.current || !next || !actions.includes(action)) return;
    lock.current = true;
    setBusy(true);
    setError(null);
    try {
      if (action === 'COMPLETE') await onComplete();
      else
        await client.mutate({
          mutation: JOURNEY_MUTATIONS[action],
          variables: {
            bookingId: next.bookingId,
            tripId: view.tripId,
            stopId: next.id,
            code: input,
            expectedCash: action === 'ALIGHT' ? quote?.cash : undefined,
            explanation: input.trim() || undefined,
          },
        });
      if (!mounted.current) return;
      if (action === 'ALIGHT' && next.bookingId && !collectCash) {
        void client
          .query<{ bookingWalletDropoffCredit: string | null }>({
            query: WALLET_DROPOFF_CREDIT,
            variables: { bookingId: next.bookingId },
            fetchPolicy: 'no-cache',
          })
          .then(({ data }) => {
            const credited = data?.bookingWalletDropoffCredit;
            if (mounted.current && credited != null && BigInt(credited) > 0n) {
              setCredited(credited);
            }
          })
          .catch(() => undefined);
      }
      setDialog(null);
      setInput('');
      if (action !== 'COMPLETE') await onRefresh();
    } catch (e) {
      if (mounted.current) {
        if (action === 'ALIGHT') setWalletEstimate(undefined);
        setError(journeyError(e));
        void onRefresh().catch(() => {});
      }
    } finally {
      lock.current = false;
      if (mounted.current) setBusy(false);
    }
  };
  const open = (action: JourneyAction) => {
    setError(null);
    setInput('');
    selectedBooking.current = next?.bookingId;
    setWalletEstimate(undefined);
    if ((action === 'ARRIVE_REST' || action === 'DEPART_REST') && next?.zeroWait === true) {
      void run(action);
      return;
    }
    setDialog(action);
  };
  return (
    <View className="mt-3">
      {credited != null && (
        <Modal transparent animationType="fade" onRequestClose={() => setCredited(null)}>
          <View className="flex-1 justify-center bg-ink/40 p-5">
            <View accessibilityViewIsModal className="gap-4 rounded-3xl bg-surface p-5">
              <View className="flex-row items-center gap-3">
                <PaymentMethodIcon method="WALLET" />
                <Text accessibilityRole="header" className="flex-1 text-lg font-bold text-ink">
                  Đã nhận tiền chuyến qua ví
                </Text>
              </View>
              <View className="gap-1 rounded-2xl bg-primary-soft p-4">
                <Text className="text-sm text-primary">Đã cộng vào Ví RouteShare</Text>
                <View
                  className="flex-row items-center gap-2"
                  accessible
                  accessibilityLabel={`Đã cộng ${BigInt(credited).toLocaleString('vi-VN')} xu`}
                >
                  <Text className="text-2xl font-bold text-primary">
                    +{BigInt(credited).toLocaleString('vi-VN')}
                  </Text>
                  <WalletCoin />
                </View>
              </View>
              <Button fullWidth onPress={() => setCredited(null)}>
                Đóng
              </Button>
            </View>
          </View>
        </Modal>
      )}
      {!actions.length && !(next?.type === 'DESTINATION' && view.uncollectedBookings?.length) && (
        <Text className="text-xs text-muted">
          {view.actionBlockedReason ?? 'Cần cập nhật trạng thái và GPS trước khi thao tác.'}
        </Text>
      )}
      {actions.map((action) => (
        <Pressable
          key={action}
          accessibilityRole="button"
          disabled={busy}
          onPress={() => open(action)}
          className={`min-h-11 rounded-xl items-center justify-center px-4 py-3 mb-2 ${action === 'ABSENCE' ? 'bg-warning-soft' : 'bg-primary'}`}
        >
          <Text
            className={`font-bold ${action === 'ABSENCE' ? 'text-warning-text' : 'text-on-primary'}`}
          >
            {(action === 'ARRIVE_REST' || action === 'DEPART_REST') && next?.zeroWait === true
              ? 'Xác nhận qua điểm'
              : JOURNEY_LABELS[action]}
          </Text>
        </Pressable>
      ))}
      {error && !dialog && (
        <Text accessibilityRole="alert" className="text-danger mt-2">
          {error}
        </Text>
      )}
      <Modal
        visible={dialog !== null}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!busy) setDialog(null);
        }}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1 justify-center bg-ink/40 px-5"
        >
          <View className="bg-surface rounded-3xl p-5 border border-border">
            <Text className="text-xl font-bold text-ink">
              {dialog ? JOURNEY_LABELS[dialog] : ''}
            </Text>
            <Text className="text-muted mt-2">Dừng xe an toàn trước khi thao tác.</Text>
            <Text className="font-semibold text-ink mt-3">
              {next?.passengerName ?? next?.label}
              {next?.seats ? ` · ${next.seats} chỗ` : ''}
            </Text>
            {dialog === 'ALIGHT' && (
              <View className="mt-3 gap-2 rounded-2xl bg-primary-soft p-4">
                <Text className="text-ink">{next?.label}</Text>
                {!quote && !error && <ActivityIndicator />}
                {collectCash && (
                  <>
                    <Text className="text-primary">Cần thu tiền mặt</Text>
                    <Text className="text-2xl font-bold text-primary">
                      {Number(quote?.cash).toLocaleString('vi-VN')} ₫
                    </Text>
                  </>
                )}
              </View>
            )}
            {dialog === 'ALIGHT' && !collectCash && walletCredit != null && (
              <Text className="font-semibold text-primary mt-3">
                Dự kiến vào ví tài xế: {BigInt(walletCredit).toLocaleString('vi-VN')} xu
              </Text>
            )}
            {dialog === 'BOARD' && (
              <>
                <Text className="text-muted mt-3">
                  Nhập 4 số khách cung cấp. Xác nhận cho toàn bộ đặt chỗ.
                </Text>
                <TextInput
                  accessibilityLabel="Mã đón 4 số"
                  value={input}
                  onChangeText={(v) => setInput(v.replace(/\D/g, '').slice(0, 4))}
                  keyboardType="number-pad"
                  maxLength={4}
                  autoFocus
                  secureTextEntry={false}
                  className="border border-border rounded-xl px-4 py-3 text-3xl text-center tracking-widest mt-3 text-ink bg-surface-muted"
                />
              </>
            )}
            {dialog === 'ABSENCE' && (
              <>
                <Text className="text-warning-text mt-3">
                  Đặt chỗ sẽ đóng. Ghi nhận này chưa kết luận lỗi của khách.
                </Text>
                <TextInput
                  accessibilityLabel="Lý do chưa gặp khách"
                  value={input}
                  onChangeText={setInput}
                  maxLength={200}
                  placeholder="Ghi chú thêm (không bắt buộc)"
                  multiline
                  className="border border-border rounded-xl p-3 mt-3 text-ink bg-surface-muted"
                />
              </>
            )}
            {dialog === 'COMPLETE' && !!view.uncollectedBookings?.length && (
              <Text className="text-warning-text mt-3">
                Xác nhận đã nhận các khoản còn lại trước khi kết thúc chuyến.
              </Text>
            )}
            {dialog === 'ALIGHT' && (
              <Text className="text-muted mt-3">
                Chỉ xác nhận khi khách đã xuống xe tại điểm trả đã đặt.
              </Text>
            )}
            {error && (
              <Text accessibilityRole="alert" className="text-danger mt-3">
                {error}
              </Text>
            )}
            <Pressable
              accessibilityRole="button"
              disabled={
                busy ||
                !dialog ||
                !actions.includes(dialog) ||
                (dialog === 'ALIGHT' && !quote) ||
                (dialog === 'BOARD' && input.length !== 4)
              }
              onPress={() => {
                if (dialog) void run(dialog);
              }}
              className="bg-primary rounded-xl min-h-11 items-center justify-center mt-4 px-4 py-3 disabled:opacity-40"
            >
              {busy ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-on-primary text-center font-bold">
                  {dialog === 'ALIGHT' && collectCash
                    ? 'Xác nhận đã trả khách và thu tiền'
                    : 'Xác nhận'}
                </Text>
              )}
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={() => setDialog(null)}
              className="min-h-11 items-center justify-center mt-2"
            >
              <Text className="text-muted">Để sau</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}
