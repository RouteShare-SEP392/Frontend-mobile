import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  AppState,
  Modal,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useMutation, useQuery } from '@apollo/client/react';
import { DRIVER_TRIP_BOOKINGS_QUERY } from '@/graphql/queries/booking.queries';
import {
  CONFIRM_BOOKING_MUTATION,
  REJECT_BOOKING_MUTATION,
} from '@/graphql/mutations/booking.mutations';
import type { BookingApi, CursorPage } from '@/types/booking-api';
import { BookingEstimatedFare } from './driver-booking-items';
import { appendPage } from '@/lib/booking-pagination';
import { TripSection } from '@/components/trip-detail/trip-section';
import { useScreenVisible } from '@/hooks/use-screen-visible';

const suggestions = [
  'Không thể nhận yêu cầu này',
  'Không thuận tiện đón tại điểm này',
  'Không thể đón đúng giờ dự kiến',
] as const;

export function DriverRequestSection({
  tripId,
  onChanged,
  summary,
  pendingCount,
  summaryReady = true,
}: {
  tripId: string;
  onChanged?: () => Promise<unknown>;
  summary?: string;
  pendingCount?: number;
  summaryReady?: boolean;
}) {
  const visible = useScreenVisible();
  const { data, loading, error, refetch, fetchMore } = useQuery<{
    driverTripBookings: CursorPage<BookingApi>;
  }>(DRIVER_TRIP_BOOKINGS_QUERY, {
    variables: { tripId, status: 'PENDING', first: 20 },
    skip: !visible,
    fetchPolicy: 'cache-and-network',
  });
  const [confirm, { loading: confirming }] = useMutation(CONFIRM_BOOKING_MUTATION);
  const [reject, { loading: rejecting }] = useMutation(REJECT_BOOKING_MUTATION);
  const [selected, setSelected] = useState<BookingApi | null>(null);
  const [detailsId, setDetailsId] = useState<string | null>(null);
  const [explanation, setExplanation] = useState<string>(suggestions[0]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [now, setNow] = useState<number | null>(null);
  const page = data?.driverTripBookings;
  const refreshAll = useCallback(
    () => Promise.all([refetch(), onChanged?.()]),
    [refetch, onChanged],
  );

  useFocusEffect(
    useCallback(() => {
      if (visible) void refreshAll().catch(() => {});
    }, [refreshAll, visible]),
  );
  useEffect(() => {
    if (!visible) return;
    const refresh = () => {
      if (AppState.currentState !== 'active') return;
      setNow(Date.now());
      void refreshAll().catch(() => {});
    };
    refresh();
    const timer = setInterval(refresh, 15000);
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => {
      clearInterval(timer);
      appState.remove();
    };
  }, [refreshAll, visible]);

  const approve = async (booking: BookingApi) => {
    if (busyId) return;
    setBusyId(booking.id);
    try {
      await confirm({ variables: { id: booking.id } });
      await refreshAll();
    } catch {
      Alert.alert(
        'Không thể duyệt',
        'Yêu cầu có thể đã hết hạn hoặc chặng không còn đủ ghế. Danh sách sẽ được tải lại.',
      );
      void refetch();
    } finally {
      setBusyId(null);
    }
  };

  const submitReject = async () => {
    if (!selected || !explanation.trim() || rejecting) return;
    setBusyId(selected.id);
    try {
      await reject({ variables: { id: selected.id, explanation: explanation.trim() } });
      setSelected(null);
      await refreshAll();
    } catch {
      Alert.alert('Không thể từ chối', 'Trạng thái yêu cầu đã thay đổi hoặc kết nối gặp lỗi.');
      void refetch();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <TripSection
      title="Yêu cầu chờ duyệt"
      tone="pending"
      summary={summary ?? 'Duyệt theo giờ đón dự kiến'}
      badge={pendingCount}
      ready={summaryReady}
      defaultExpanded={(pendingCount ?? page?.items.length ?? 0) > 0}
      collapsible={!(summaryReady && pendingCount === 0 && page?.items.length === 0 && !error)}
    >
      <Text className="text-muted text-xs mt-1">Yêu cầu chờ duyệt chưa giữ ghế.</Text>
      {loading && !page && <Text className="text-muted mt-4">Đang tải yêu cầu...</Text>}
      {error && (
        <TouchableOpacity onPress={() => void refetch()} className="min-h-11 justify-center">
          <Text className="text-danger">Không tải được. Chạm để thử lại.</Text>
        </TouchableOpacity>
      )}
      {page && page.items.length === 0 && (
        <Text className="text-muted mt-4">Chưa có yêu cầu đang chờ.</Text>
      )}
      {page?.items.map((booking) => (
        <View key={booking.id} className="border-t border-border mt-4 pt-4">
          <Text className="font-bold text-ink">
            {booking.passengerDisplayName || 'Hành khách'} · {booking.seatsBooked} chỗ
            {booking.recurringEnrollment?.status === 'APPROVED' ? ' · Khách định kỳ' : ''}
          </Text>
          <Text
            className="text-ink mt-1 leading-5"
            numberOfLines={detailsId === booking.id ? undefined : 2}
          >
            {booking.pickupLabel} → {booking.dropoffLabel}
          </Text>
          <Text className="text-muted text-xs mt-1">
            Đón{' '}
            {new Date(booking.plannedPickupTime).toLocaleString('vi-VN', {
              timeZone: 'Asia/Ho_Chi_Minh',
              hour: '2-digit',
              minute: '2-digit',
              day: '2-digit',
              month: '2-digit',
            })}
          </Text>
          <BookingEstimatedFare amount={booking.estimatedTotalAmount} seats={booking.seatsBooked} />
          {detailsId === booking.id && (
            <View className="mt-2">
              <Text className="text-muted text-xs">
                Trả{' '}
                {new Date(booking.plannedDropoffTime).toLocaleString('vi-VN', {
                  timeZone: 'Asia/Ho_Chi_Minh',
                  hour: '2-digit',
                  minute: '2-digit',
                  day: '2-digit',
                  month: '2-digit',
                })}
              </Text>
              <Text className="text-muted text-xs mt-1">Mã đặt chỗ · {booking.bookingCode}</Text>
            </View>
          )}
          {now === null || now >= Date.parse(booking.expiresAt || booking.plannedPickupTime) ? (
            <Text className="text-warning-text mt-3">
              Đã tới giờ đón. Đang cập nhật trạng thái yêu cầu.
            </Text>
          ) : (
            <View className="flex-row flex-wrap items-center mt-3 gap-y-2">
              <TouchableOpacity
                disabled={!!busyId || confirming}
                onPress={() => void approve(booking)}
                className="min-h-11 bg-primary rounded-xl px-4 justify-center mr-2"
                accessibilityRole="button"
                accessibilityLabel={`Duyệt yêu cầu của ${booking.passengerDisplayName || 'hành khách'}`}
              >
                <Text className="text-white font-bold">
                  {busyId === booking.id ? 'Đang xử lý...' : 'Duyệt'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                disabled={!!busyId}
                onPress={() => {
                  setSelected(booking);
                  setExplanation(suggestions[0]);
                }}
                className="min-h-11 border border-danger/40 rounded-xl px-4 justify-center"
                accessibilityRole="button"
                accessibilityLabel={`Từ chối yêu cầu của ${booking.passengerDisplayName || 'hành khách'}`}
              >
                <Text className="text-danger font-bold">Từ chối</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setDetailsId(detailsId === booking.id ? null : booking.id)}
                className="min-h-11 justify-center px-3"
                accessibilityRole="button"
                accessibilityLabel={`Chi tiết yêu cầu của ${booking.passengerDisplayName || 'hành khách'}`}
                accessibilityState={{ expanded: detailsId === booking.id }}
              >
                <Text className="text-primary text-xs font-semibold">
                  {detailsId === booking.id ? 'Thu gọn' : 'Chi tiết'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      ))}
      {page?.hasNextPage && (
        <TouchableOpacity
          onPress={() =>
            void fetchMore({
              variables: { after: page.endCursor },
              updateQuery: (previous, { fetchMoreResult }) =>
                fetchMoreResult
                  ? {
                      ...previous,
                      driverTripBookings: appendPage(
                        previous.driverTripBookings,
                        fetchMoreResult.driverTripBookings,
                      ),
                    }
                  : previous,
            })
          }
          className="min-h-11 justify-center items-center mt-3"
          accessibilityRole="button"
          accessibilityLabel="Xem thêm yêu cầu"
        >
          <Text className="text-primary font-bold">Xem thêm</Text>
        </TouchableOpacity>
      )}
      <Modal
        visible={!!selected}
        transparent
        animationType="slide"
        onRequestClose={() => setSelected(null)}
      >
        <View className="flex-1 justify-end bg-black/40">
          <View className="bg-surface rounded-t-3xl p-5 pb-10">
            <Text className="text-lg font-bold text-ink">Lý do từ chối</Text>
            <Text className="text-muted mt-1">Chọn gợi ý rồi sửa lại nếu cần.</Text>
            <ScrollView className="max-h-64 mt-3">
              {suggestions.map((reason) => (
                <TouchableOpacity
                  key={reason}
                  onPress={() => setExplanation(reason)}
                  className={`min-h-11 px-3 justify-center rounded-xl mb-2 ${explanation === reason ? 'bg-primary-soft' : 'bg-surface-muted'}`}
                  accessibilityRole="button"
                  accessibilityLabel={reason}
                >
                  <Text className="text-ink">{reason}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TextInput
              value={explanation}
              onChangeText={setExplanation}
              maxLength={200}
              multiline
              className="border border-border rounded-xl p-3 text-ink mt-2 min-h-12 bg-surface-muted"
              accessibilityLabel="Chỉnh sửa lý do từ chối"
            />
            <View className="flex-row mt-4">
              <TouchableOpacity
                onPress={() => setSelected(null)}
                className="flex-1 min-h-12 justify-center items-center mr-2 border border-border rounded-xl"
              >
                <Text className="text-ink font-bold">Đóng</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => void submitReject()}
                disabled={!explanation.trim() || rejecting}
                className="flex-1 min-h-12 justify-center items-center bg-danger rounded-xl"
              >
                <Text className="text-white font-bold">Xác nhận từ chối</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </TripSection>
  );
}
