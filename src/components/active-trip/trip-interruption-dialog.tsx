import React, { useRef, useState } from 'react';
import { Modal, Pressable, Text, TextInput, View } from 'react-native';
import { useApolloClient } from '@apollo/client/react';
import { useRouter } from 'expo-router';
import { INTERRUPT_TRIP_BREAKDOWN } from '@/graphql/mutations/journey.mutations';
import { TRIP_DETAIL_QUERY } from '@/graphql/queries/trip.queries';
export function TripInterruptionDialog({
  tripId,
  onChanged,
  renderTrigger,
}: {
  tripId: string;
  onChanged: () => Promise<unknown>;
  renderTrigger?: (open: () => void) => React.ReactNode;
}) {
  const client = useApolloClient(),
    router = useRouter(),
    lock = useRef(false);
  const [open, setOpen] = useState(false),
    [busy, setBusy] = useState(false),
    [note, setNote] = useState(''),
    [error, setError] = useState<string | null>(null);
  const end = async () => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError(null);
    try {
      try {
        await client.mutate({
          mutation: INTERRUPT_TRIP_BREAKDOWN,
          variables: { tripId, explanation: note.trim() || undefined },
        });
      } catch (cause) {
        const state = await client
          .query<{ tripDetail: { status: string; cancellationReason?: string } }>({
            query: TRIP_DETAIL_QUERY,
            variables: { id: tripId },
            fetchPolicy: 'network-only',
          })
          .catch(() => null);
        if (
          state?.data?.tripDetail.status !== 'CANCELLED' ||
          state.data.tripDetail.cancellationReason !== 'VEHICLE_BREAKDOWN'
        )
          throw cause;
      }
      setOpen(false);
      void onChanged().catch(() => {});
      router.replace({ pathname: '/published-trip-detail', params: { id: tripId } });
    } catch {
      setError('Chưa kết thúc được. Kiểm tra kết nối rồi thử lại.');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  return (
    <>
      {renderTrigger ? (
        renderTrigger(() => setOpen(true))
      ) : (
        <Pressable
          accessibilityRole="button"
          onPress={() => setOpen(true)}
          className="min-h-11 justify-center"
        >
          <Text className="text-danger font-semibold">Xe hỏng</Text>
        </Pressable>
      )}
      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!busy) setOpen(false);
        }}
      >
        <View className="flex-1 justify-end bg-ink/40">
          <View className="bg-surface rounded-t-3xl px-5 pt-5 pb-8 border-t border-border">
            <Text className="text-xl font-bold text-ink">Kết thúc do xe hỏng?</Text>
            <Text className="text-muted mt-3">
              Khách trên xe được miễn tiền. Khoản đã chốt của khách xuống trước giữ nguyên.
            </Text>
            <TextInput
              accessibilityLabel="Ghi chú xe hỏng"
              value={note}
              onChangeText={setNote}
              maxLength={200}
              placeholder="Ghi chú (không bắt buộc)"
              className="border border-border rounded-xl p-3 mt-3 text-ink bg-surface-muted"
            />
            {!!error && (
              <Text accessibilityRole="alert" className="text-danger mt-2">
                {error}
              </Text>
            )}
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={() => void end()}
              className="min-h-11 bg-danger rounded-xl justify-center items-center mt-4"
            >
              <Text className="text-on-primary font-bold">
                {busy ? 'Đang lưu…' : 'Kết thúc chuyến'}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={() => setOpen(false)}
              className="min-h-11 justify-center items-center"
            >
              <Text className="text-ink">Để sau</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}
