import { ChevronLeft } from 'lucide-react-native';
import { useTripEditWindow } from '@/hooks/use-trip-edit-window';
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, Pressable, Alert, ScrollView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMutation, useQuery } from '@apollo/client/react';
import { randomUUID } from 'expo-crypto';
import { TRIP_DETAIL_QUERY } from '@/graphql/queries/trip.queries';
import {
  CANCEL_DRIVER_TRIP,
  type TripChangeResult,
} from '@/graphql/mutations/trip-change.mutations';
import { useDriverTripChange } from '@/hooks/use-driver-trip-change';
import { TripChangeConfirmation } from '@/components/trip-detail/trip-change-confirmation';
import type { TripDetail } from '@/types/trip-detail';
import { ScreenHeader } from '@/components/ui/screen-header';
export default function TripChangeScreen() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  const router = useRouter();
  const flow = useDriverTripChange();
  const { data, error, loading, refetch } = useQuery<{ tripDetail: TripDetail }>(
    TRIP_DETAIL_QUERY,
    { variables: { id: tripId }, skip: !tripId, fetchPolicy: 'network-only' },
  );
  const trip = data?.tripDetail;
  const editWindow = useTripEditWindow(trip);
  const [departure, setDeparture] = useState('');
  const [reason, setReason] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const seeded = useRef(false);
  const key = useRef<{ text: string; key: string } | null>(null);
  const cancelling = useRef(false);
  const [cancel, { loading: cancellingState }] = useMutation<{
    cancelDriverTrip: TripChangeResult;
  }>(CANCEL_DRIVER_TRIP);
  useEffect(() => {
    if (trip && !seeded.current) {
      setDeparture(
        new Date(Date.parse(trip.departureTime) + 7 * 3600000)
          .toISOString()
          .slice(0, 16)
          .replace('T', ' '),
      );
      seeded.current = true;
    }
  }, [trip]);
  useEffect(() => {
    if (flow.result)
      router.replace({
        pathname: '/published-trip-detail',
        params: { id: flow.result.replacementTripId ?? tripId },
      });
  }, [flow.result, router, tripId]);
  async function cancelTrip() {
    if (!trip || cancelling.current) return;
    if (!reason.trim()) {
      setMessage('Vui lòng nhập lý do hủy chuyến.');
      return;
    }
    cancelling.current = true;
    setMessage(null);
    const text = JSON.stringify([tripId, trip.revision, reason.trim()]);
    if (key.current?.text !== text) key.current = { text, key: randomUUID() };
    try {
      await cancel({
        variables: {
          input: {
            tripId,
            expectedRevision: trip.revision,
            clientRequestId: key.current.key,
            explanation: reason.trim(),
          },
        },
      });
      router.replace({ pathname: '/published-trip-detail', params: { id: tripId } });
    } catch {
      setMessage(
        'Không hủy được. Chuyến có thể đã đón khách hoặc đổi trạng thái. Tải lại để kiểm tra.',
      );
    } finally {
      cancelling.current = false;
    }
  }
  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <ScreenHeader title="Quản lý chuyến đã đăng" />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 32 }}
      >
        {loading && <Text className="text-muted">Đang tải…</Text>}
        {error && (
          <Pressable onPress={() => void refetch()} className="p-4">
            <Text className="text-danger">Không tải được chuyến. Chạm để thử lại.</Text>
          </Pressable>
        )}
        {trip?.status === 'PUBLISHED' && editWindow.blocked && (
          <View className="bg-warning-soft border border-warning/40 rounded-2xl p-4 gap-3 mb-4">
            <Text className="text-warning-text">{editWindow.message}</Text>
            <View className="flex-row gap-5">
              <Pressable onPress={() => router.back()}>
                <Text className="font-semibold text-primary">Giữ chuyến</Text>
              </Pressable>
              <Pressable onPress={editWindow.retry}>
                <Text className="text-primary">Kiểm tra lại</Text>
              </Pressable>
            </View>
            <Text className="text-muted text-xs">
              Nếu muốn hủy, nhập lý do và xác nhận ở phần Hủy chuyến bên dưới.
            </Text>
          </View>
        )}
        {trip?.status === 'PUBLISHED' && !editWindow.blocked && (
          <View className="bg-surface rounded-2xl p-4 gap-3 mb-4 border border-border">
            <Text className="font-bold text-ink">Đổi giờ xuất phát</Text>
            <Text className="text-muted">Nhập ngày giờ Việt Nam: YYYY-MM-DD HH:mm</Text>
            <TextInput
              accessibilityLabel="Giờ xuất phát mới"
              value={departure}
              onChangeText={setDeparture}
              editable={!flow.loading}
              className="border border-border rounded-xl p-3 text-ink bg-surface-muted"
            />
            <Pressable
              disabled={flow.loading}
              onPress={() => {
                const value = new Date(departure.replace(' ', 'T') + ':00+07:00');
                if (
                  !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(departure) ||
                  !Number.isFinite(value.getTime()) ||
                  new Date(value.getTime() + 7 * 3600000)
                    .toISOString()
                    .slice(0, 16)
                    .replace('T', ' ') !== departure
                ) {
                  setMessage('Ngày giờ không hợp lệ.');
                  return;
                }
                void flow.requestPreview({
                  tripId,
                  expectedRevision: trip.revision,
                  departureTime: value.toISOString(),
                });
              }}
              className="bg-primary p-4 rounded-xl items-center"
            >
              <Text className="text-white font-bold">Xem thay đổi</Text>
            </Pressable>
            <Pressable
              onPress={() =>
                router.push({ pathname: '/(tabs)/publish', params: { editTripId: tripId } })
              }
              className="p-3"
            >
              <Text className="text-primary font-semibold">Cập nhật tuyến đường →</Text>
            </Pressable>
            <Text className="text-muted text-xs">
              Xe, số ghế, đơn giá và chế độ duyệt giữ nguyên.
            </Text>
          </View>
        )}
        {trip && ['PUBLISHED', 'IN_PROGRESS'].includes(trip.status) && (
          <View className="bg-surface p-4 rounded-2xl gap-3 border border-border">
            <Text className="font-bold text-danger">Hủy chuyến</Text>
            <Text className="text-muted">
              Chỉ hủy khi chưa từng đón khách. Các yêu cầu chờ và đặt chỗ đã xác nhận sẽ bị hủy;
              khách được thông báo.
            </Text>
            <TextInput
              accessibilityLabel="Lý do hủy chuyến"
              value={reason}
              onChangeText={setReason}
              editable={!cancellingState}
              maxLength={200}
              multiline
              placeholder="Lý do hủy chuyến"
              className="border border-border rounded-xl p-3 text-ink bg-surface-muted"
            />
            <Pressable
              disabled={cancellingState}
              onPress={() =>
                Alert.alert('Hủy chuyến?', 'Tất cả đặt chỗ hiện tại sẽ bị hủy và nhận thông báo.', [
                  { text: 'Quay lại', style: 'cancel' },
                  { text: 'Hủy chuyến', style: 'destructive', onPress: () => void cancelTrip() },
                ])
              }
              className="border border-danger/40 rounded-xl p-4 items-center bg-danger-soft/30"
            >
              <Text className="text-danger font-bold">
                {cancellingState ? 'Đang hủy…' : 'Xác nhận hủy chuyến'}
              </Text>
            </Pressable>
          </View>
        )}
        {(message || flow.error) && (
          <Text className="text-danger mt-3">{message ?? flow.error}</Text>
        )}
      </ScrollView>
      {!editWindow.blocked && <TripChangeConfirmation flow={flow} />}
    </SafeAreaView>
  );
}
