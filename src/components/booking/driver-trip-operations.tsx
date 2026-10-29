import { formatVnd } from '@/lib/cost-estimate';
import React, { useCallback } from 'react';
import { Pressable, Text } from 'react-native';
import { useQuery } from '@apollo/client/react';
import {
  DRIVER_TRIP_BOOKINGS_QUERY,
  DRIVER_TRIP_SUMMARY_QUERY,
} from '@/graphql/queries/booking.queries';
import type { DriverTripSummary } from '@/types/driver-trip-summary';
import type { BookingApi, CursorPage } from '@/types/booking-api';
import { TripSection } from '@/components/trip-detail/trip-section';
import { appendPage } from '@/lib/booking-pagination';
import { DriverRequestSection } from './driver-request-section';
import { ConfirmedPassengerItem, SeatIntervalItem } from './driver-booking-items';
import { useScreenVisible } from '@/hooks/use-screen-visible';

const time = (value: string) =>
  new Date(value).toLocaleString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
  });
export function DriverTripOperations({
  tripId,
  accepting,
  completed = false,
}: {
  tripId: string;
  accepting: boolean;
  completed?: boolean;
}) {
  const visible = useScreenVisible();
  const overview = useQuery<{ driverTripSummary: DriverTripSummary }>(DRIVER_TRIP_SUMMARY_QUERY, {
    variables: { tripId },
    skip: !visible,
    fetchPolicy: 'cache-and-network',
  });
  const confirmed = useQuery<{ driverTripBookings: CursorPage<BookingApi> }>(
    DRIVER_TRIP_BOOKINGS_QUERY,
    {
      variables: { tripId, status: completed ? 'COMPLETED' : 'CONFIRMED', first: 20 },
      skip: !visible,
      fetchPolicy: 'cache-and-network',
    },
  );
  const refetchOverview = overview.refetch;
  const refetchConfirmed = confirmed.refetch;
  const refresh = useCallback(
    () => Promise.all([refetchOverview(), refetchConfirmed()]),
    [refetchOverview, refetchConfirmed],
  );
  const summary = overview.data?.driverTripSummary;
  const page = confirmed.data?.driverTripBookings;
  const pending = summary
    ? summary.pendingCount === 0
      ? 'Không có yêu cầu chờ'
      : summary.nextPendingPickup
        ? `Đón sớm nhất ${time(summary.nextPendingPickup)}`
        : 'Cần tài xế duyệt'
    : 'Đang tải yêu cầu';
  return (
    <>
      {overview.error && (
        <Pressable
          accessibilityRole="button"
          onPress={() => void refresh().catch(() => {})}
          className="min-h-11 px-4 py-3 mb-3 bg-red-50 rounded-xl"
        >
          <Text className="text-red-700">Không tải được tổng quan. Chạm để thử lại.</Text>
        </Pressable>
      )}
      {accepting && (
        <DriverRequestSection
          tripId={tripId}
          onChanged={refresh}
          summary={pending}
          pendingCount={summary?.pendingCount}
          summaryReady={!!summary}
        />
      )}
      <TripSection
        title={completed ? 'Khách đã đi' : 'Khách đã xác nhận'}
        tone="confirmed"
        summary={
          summary
            ? `${summary.confirmedCount} đặt chỗ · ${summary.passengerJourneys} lượt khách`
            : 'Đang tải hành khách'
        }
      >
        {confirmed.error && (
          <Pressable
            accessibilityRole="button"
            onPress={() => void confirmed.refetch().catch(() => {})}
            className="min-h-11 justify-center"
          >
            <Text className="text-red-700">Không tải được hành khách. Chạm để thử lại.</Text>
          </Pressable>
        )}
        {!page && confirmed.loading && <Text className="text-muted">Đang tải hành khách...</Text>}
        {page?.items.length === 0 && (
          <Text className="text-muted">Chưa có khách được xác nhận.</Text>
        )}
        {page?.items.map((booking) => (
          <ConfirmedPassengerItem key={booking.id} booking={booking} />
        ))}
        {page?.hasNextPage && (
          <Pressable
            accessibilityRole="button"
            className="min-h-11 justify-center"
            onPress={() =>
              void confirmed
                .fetchMore({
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
                .catch(() => {})
            }
          >
            <Text className="text-brand-700 font-semibold">Xem thêm hành khách</Text>
          </Pressable>
        )}
      </TripSection>
      {completed && summary?.finalizedTotalAmount != null && (
        <TripSection
          title="Chi phí đã chốt"
          tone="cost"
          summary={`Thu nhập: ${formatVnd(Number(summary.driverEarnings ?? 0))}`}
        >
          <Text className="text-ink">
            Đã thu: {formatVnd(Number(summary.collectedAmount ?? 0))}
          </Text>
          <Text className="text-muted mt-2">
            Phí nền tảng: {formatVnd(Number(summary.platformFee ?? 0))}
          </Text>
          <Text className="text-brand-700 font-bold mt-2">
            Thu nhập: {formatVnd(Number(summary.driverEarnings ?? 0))}
          </Text>
          <Text className="text-xs text-muted mt-2">
            Chưa thu: {formatVnd(Number(summary.uncollectedAmount ?? 0))}
          </Text>
        </TripSection>
      )}
      <TripSection
        title={completed ? 'Lịch sử ghế theo chặng' : 'Ghế theo chặng'}
        tone="seats"
        summary={
          summary
            ? `Chia sẻ ${summary.totalSeats} ghế · ${summary.intervals.length} đoạn trên tuyến`
            : 'Đang tải ghế theo chặng'
        }
      >
        <Text className="text-muted text-xs mb-3">
          {completed
            ? 'Phân bổ chỗ đã đặt trên từng chặng của chuyến đi.'
            : 'Chỉ đặt chỗ đã xác nhận giữ ghế. Ghế được dùng lại sau điểm trả khách.'}
        </Text>
        {summary?.intervals.map((row) => (
          <SeatIntervalItem
            key={`${row.tripLegId}-${row.startFraction}`}
            interval={row}
            total={summary.totalSeats}
          />
        ))}
        {summary?.intervals.length === 0 && (
          <Text className="text-muted">Chưa có dữ liệu chặng đường.</Text>
        )}
      </TripSection>
    </>
  );
}
