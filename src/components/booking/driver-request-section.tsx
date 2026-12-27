import { FareLine } from '@/components/fare-breakdown/fare-card';
import { moneyLabel } from '@/lib/fare-breakdown';
import { pickupWithoutSharedCity, withoutRepeatedCity } from '@/lib/booking-address-display';
import { formatVietnamDisplayTimestamp, formatVietnamTimeHm } from '@/lib/trip-calendar';
import React, { useCallback, useEffect, useState } from 'react';
import { ACCOUNT_LOCK_PENDING_MESSAGE, isAccountLockPending } from '@/lib/publish-trip-errors';
import { Alert, AppState, Modal, ScrollView, Text, TextInput, Pressable, View } from 'react-native';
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
    } catch (error) {
      Alert.alert(
        'Không thể duyệt',
        isAccountLockPending(error)
          ? ACCOUNT_LOCK_PENDING_MESSAGE
          : 'Yêu cầu có thể đã hết hạn hoặc chặng không còn đủ ghế. Danh sách sẽ được tải lại.',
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
        <Pressable onPress={() => void refetch()} className="min-h-11 justify-center">
          <Text className="text-danger">Không tải được. Chạm để thử lại.</Text>
        </Pressable>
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
          {[
            {
              label: 'Đón',
              place:
                booking.pickupMeetingLabel &&
                pickupWithoutSharedCity(booking.pickupMeetingLabel, booking.dropoffMeetingLabel),
              time: booking.plannedPickupTime,
            },
            {
              label: 'Trả',
              place:
                booking.dropoffMeetingLabel && withoutRepeatedCity(booking.dropoffMeetingLabel),
              time: booking.plannedDropoffTime,
            },
          ].map(({ label, place, time }) => (
            <Text
              key={label}
              className="mt-1 text-sm text-ink"
              numberOfLines={detailsId === booking.id ? undefined : 2}
            >
              <Text className="font-semibold">
                {label}{' '}
                {(detailsId === booking.id
                  ? formatVietnamDisplayTimestamp(time)
                  : formatVietnamTimeHm(time)) ?? '—'}
              </Text>
              {place
                ? ` · ${
                    detailsId === booking.id
                      ? place
                      : place
                          .split(',')
                          .slice(0, 2)
                          .map((part) => part.trim())
                          .filter(Boolean)
                          .join(', ')
                  }`
                : ''}
            </Text>
          ))}
          <BookingEstimatedFare amount={booking.estimatedTotalAmount} seats={booking.seatsBooked} />
          {booking.estimatedDriverNetVnd != null && (
            <FareLine
              label="Dự kiến nhận sau phí"
              value={moneyLabel(booking.estimatedDriverNetVnd)}
              strong
            />
          )}
          {(booking.estimatedFareDetails?.pickupSurchargeVnd ?? 0) > 0 && (
            <Text className="text-xs text-muted">
              Gồm phụ phí đón khách{' '}
              {moneyLabel(String(booking.estimatedFareDetails?.pickupSurchargeVnd))}
            </Text>
          )}
          {detailsId === booking.id && (
            <Text className="mt-2 text-xs text-muted">Mã đặt chỗ · {booking.bookingCode}</Text>
          )}
          {now === null || now >= Date.parse(booking.expiresAt || booking.plannedPickupTime) ? (
            <Text className="text-warning-text mt-3">
              Đã tới giờ đón. Đang cập nhật trạng thái yêu cầu.
            </Text>
          ) : (
            <View className="flex-row flex-wrap items-center mt-3 gap-y-2">
              <Pressable
                disabled={!!busyId || confirming}
                onPress={() => void approve(booking)}
                className="min-h-11 bg-primary rounded-xl px-4 justify-center mr-2"
                accessibilityRole="button"
                accessibilityLabel={`Duyệt yêu cầu của ${booking.passengerDisplayName || 'hành khách'}`}
              >
                <Text className="text-on-primary font-bold">
                  {busyId === booking.id ? 'Đang xử lý...' : 'Duyệt'}
                </Text>
              </Pressable>
              <Pressable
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
              </Pressable>
              <Pressable
                onPress={() => setDetailsId(detailsId === booking.id ? null : booking.id)}
                className="min-h-11 justify-center px-3"
                accessibilityRole="button"
                accessibilityLabel={`Chi tiết yêu cầu của ${booking.passengerDisplayName || 'hành khách'}`}
                accessibilityState={{ expanded: detailsId === booking.id }}
              >
                <Text className="text-primary text-xs font-semibold">
                  {detailsId === booking.id ? 'Thu gọn' : 'Chi tiết'}
                </Text>
              </Pressable>
            </View>
          )}
        </View>
      ))}
      {page?.hasNextPage && (
        <Pressable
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
        </Pressable>
      )}
      <Modal
        visible={!!selected}
        transparent
        animationType="slide"
        onRequestClose={() => setSelected(null)}
      >
        <View className="flex-1 justify-end bg-ink/40">
          <View className="bg-surface rounded-t-3xl p-5 pb-10">
            <Text className="text-lg font-bold text-ink">Lý do từ chối</Text>
            <Text className="text-muted mt-1">Chọn gợi ý rồi sửa lại nếu cần.</Text>
            <ScrollView className="max-h-64 mt-3">
              {suggestions.map((reason) => (
                <Pressable
                  key={reason}
                  onPress={() => setExplanation(reason)}
                  className={`min-h-11 px-3 justify-center rounded-xl mb-2 ${explanation === reason ? 'bg-primary-soft' : 'bg-surface-muted'}`}
                  accessibilityRole="button"
                  accessibilityLabel={reason}
                >
                  <Text className="text-ink">{reason}</Text>
                </Pressable>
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
              <Pressable
                onPress={() => setSelected(null)}
                className="flex-1 min-h-12 justify-center items-center mr-2 border border-border rounded-xl"
              >
                <Text className="text-ink font-bold">Đóng</Text>
              </Pressable>
              <Pressable
                onPress={() => void submitReject()}
                disabled={!explanation.trim() || rejecting}
                className="flex-1 min-h-12 justify-center items-center bg-danger rounded-xl"
              >
                <Text className="text-on-primary font-bold">Xác nhận từ chối</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </TripSection>
  );
}
