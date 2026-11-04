import React, { useRef, useState } from 'react';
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
import type { TripDetail } from '@/types/trip-detail';
export default function TripChangeScreen() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  const router = useRouter();
  const { data, error, loading, refetch } = useQuery<{ tripDetail: TripDetail }>(
    TRIP_DETAIL_QUERY,
    { variables: { id: tripId }, skip: !tripId, fetchPolicy: 'network-only' },
  );
  const trip = data?.tripDetail;
  const [reason, setReason] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const key = useRef<{ text: string; key: string } | null>(null);
  const cancelling = useRef(false);
  const [cancel, { loading: cancellingState }] = useMutation<{
    cancelDriverTrip: TripChangeResult;
  }>(CANCEL_DRIVER_TRIP);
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
    <SafeAreaView className="flex-1 bg-canvas px-5">
      <Pressable accessibilityRole="button" onPress={() => router.back()} className="py-4">
        <Text className="text-brand-700">Quay lại</Text>
      </Pressable>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 32 }}>
        <Text className="text-xl font-bold mb-4">Quản lý chuyến đã đăng</Text>
        {loading && <Text>Đang tải…</Text>}
        {error && (
          <Pressable onPress={() => void refetch()} className="p-4">
            <Text className="text-red-600">Không tải được chuyến. Chạm để thử lại.</Text>
          </Pressable>
        )}
        {trip && ['PUBLISHED', 'IN_PROGRESS'].includes(trip.status) && (
          <View className="bg-white p-4 rounded-2xl gap-3">
            <Text className="font-bold text-red-700">Hủy chuyến</Text>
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
              className="border border-gray-200 rounded-xl p-3"
            />
            <Pressable
              disabled={cancellingState}
              onPress={() =>
                Alert.alert('Hủy chuyến?', 'Tất cả đặt chỗ hiện tại sẽ bị hủy và nhận thông báo.', [
                  { text: 'Quay lại', style: 'cancel' },
                  { text: 'Hủy chuyến', style: 'destructive', onPress: () => void cancelTrip() },
                ])
              }
              className="border border-red-300 rounded-xl p-4 items-center"
            >
              <Text className="text-red-600 font-bold">
                {cancellingState ? 'Đang hủy…' : 'Xác nhận hủy chuyến'}
              </Text>
            </Pressable>
          </View>
        )}
        {message && <Text className="text-red-600 mt-3">{message}</Text>}
      </ScrollView>
    </SafeAreaView>
  );
}
