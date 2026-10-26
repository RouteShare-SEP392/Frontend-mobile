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
import { useApolloClient } from '@apollo/client/react';
import { useRouter } from 'expo-router';
import type { ActiveTripView } from '@/types/active-trip';
import { driverActions, JOURNEY_LABELS, type JourneyAction } from '@/lib/journey-actions';
import { journeyError } from '@/lib/journey-errors';
import { JOURNEY_MUTATIONS } from '@/graphql/mutations/journey.mutations';
export function DriverJourneyActions({
  view,
  now,
  onRefresh,
}: {
  view: ActiveTripView;
  now: number;
  onRefresh: () => Promise<unknown>;
}) {
  const client = useApolloClient(),
    router = useRouter();
  const [dialog, setDialog] = useState<JourneyAction | null>(null),
    [input, setInput] = useState(''),
    [busy, setBusy] = useState(false),
    [error, setError] = useState<string | null>(null);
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
  const run = async (action: JourneyAction) => {
    if (lock.current || !next || !actions.includes(action)) return;
    lock.current = true;
    setBusy(true);
    setError(null);
    try {
      await client.mutate({
        mutation: JOURNEY_MUTATIONS[action],
        variables: {
          bookingId: next.bookingId,
          tripId: view.tripId,
          stopId: next.id,
          code: input,
          explanation: input.trim() || undefined,
        },
      });
      if (!mounted.current) return;
      setDialog(null);
      setInput('');
      if (action === 'COMPLETE')
        router.replace({ pathname: '/trip-reviews', params: { tripId: view.tripId } });
      else await onRefresh();
    } catch (e) {
      if (mounted.current) {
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
    setDialog(action);
  };
  return (
    <View className="mt-3">
      {!actions.length && (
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
          className={`min-h-11 rounded-xl items-center justify-center px-4 py-3 mb-2 ${action === 'ABSENCE' ? 'bg-amber-50' : 'bg-brand-700'}`}
        >
          <Text className={`font-bold ${action === 'ABSENCE' ? 'text-amber-900' : 'text-white'}`}>
            {JOURNEY_LABELS[action]}
          </Text>
        </Pressable>
      ))}
      {error && !dialog && (
        <Text accessibilityRole="alert" className="text-red-700 mt-2">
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
          className="flex-1 justify-center bg-black/40 px-5"
        >
          <View className="bg-white rounded-3xl p-5">
            <Text className="text-xl font-bold text-ink">
              {dialog ? JOURNEY_LABELS[dialog] : ''}
            </Text>
            <Text className="text-muted mt-2">Dừng xe an toàn trước khi thao tác.</Text>
            <Text className="font-semibold mt-3">
              {next?.passengerName ?? next?.label}
              {next?.seats ? ` · ${next.seats} chỗ` : ''}
            </Text>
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
                  className="border border-gray-200 rounded-xl px-4 py-3 text-3xl text-center tracking-widest mt-3"
                />
              </>
            )}
            {dialog === 'ABSENCE' && (
              <>
                <Text className="text-amber-900 mt-3">
                  Đặt chỗ sẽ đóng. Ghi nhận này chưa kết luận lỗi của khách.
                </Text>
                <TextInput
                  accessibilityLabel="Lý do chưa gặp khách"
                  value={input}
                  onChangeText={setInput}
                  maxLength={200}
                  placeholder="Ghi chú thêm (không bắt buộc)"
                  multiline
                  className="border border-gray-200 rounded-xl p-3 mt-3"
                />
              </>
            )}
            {dialog === 'ALIGHT' && (
              <Text className="text-muted mt-3">Xác nhận khách đã xuống tại điểm trả đã đặt.</Text>
            )}
            {error && (
              <Text accessibilityRole="alert" className="text-red-700 mt-3">
                {error}
              </Text>
            )}
            <Pressable
              accessibilityRole="button"
              disabled={
                busy ||
                !dialog ||
                !actions.includes(dialog) ||
                (dialog === 'BOARD' && input.length !== 4)
              }
              onPress={() => {
                if (dialog) void run(dialog);
              }}
              className="bg-brand-700 rounded-xl min-h-11 items-center justify-center mt-4 px-4 py-3 disabled:opacity-40"
            >
              {busy ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white font-bold">Xác nhận</Text>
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
