import { hasConfirmedBooking } from '@/lib/booking-status-copy';
import { formatVietnamDisplayTimestamp } from '@/lib/trip-calendar';
import { DriverFareSummary } from '@/components/fare-breakdown/fare-breakdown-content';
import React, { useCallback } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useQuery } from '@apollo/client/react';
import {
  DRIVER_TRIP_BOOKINGS_QUERY,
  DRIVER_TRIP_SUMMARY_QUERY,
} from '@/graphql/queries/booking.queries';
import type { DriverTripSummary } from '@/types/driver-trip-summary';
import type { BookingApi, CursorPage } from '@/types/booking-api';
import { Divider, ListRow } from '@/components/ui/primitives';
import { TripSection } from '@/components/trip-detail/trip-section';
import { appendPage } from '@/lib/booking-pagination';
import { DriverRequestSection } from './driver-request-section';
import { ConfirmedPassengerItem, SeatIntervalItem } from './driver-booking-items';
import { BookingIncidentAction } from '@/features/booking-chat/booking-incident-action';
import { useScreenVisible } from '@/hooks/use-screen-visible';

const time = (value: string) => formatVietnamDisplayTimestamp(value);
export function DriverTripOperations({
  tripId,
  accepting,
  completed = false,
  historyLayout = false,
  onReview,
}: {
  tripId: string;
  accepting: boolean;
  completed?: boolean;
  historyLayout?: boolean;
  onReview?: () => void;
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
      variables: { tripId, ...(accepting ? { status: 'CONFIRMED' } : {}), first: 20 },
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
  const intervals: NonNullable<typeof summary>['intervals'] = [];
  for (const row of summary?.intervals ?? []) {
    const previous = intervals[intervals.length - 1];
    if (
      !historyLayout &&
      previous &&
      previous.toLabel === row.fromLabel &&
      previous.availableSeats === row.availableSeats
    ) {
      intervals[intervals.length - 1] = { ...previous, toLabel: row.toLabel };
    } else {
      intervals.push(row);
    }
  }
  const page = confirmed.data?.driverTripBookings;
  const visibleBookings = page?.items.filter(
    (booking) =>
      completed ||
      booking.status === 'CONFIRMED' ||
      (hasConfirmedBooking(booking) &&
        (Boolean(booking.alightedAt) || booking.status === 'CANCELLED')),
  );
  const reportBooking =
    historyLayout && page?.items.length === 1 && !page.hasNextPage ? page.items[0] : undefined;
  const showReportPerBooking =
    historyLayout && !!page && (page.items.length > 1 || page.hasNextPage);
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
          className="min-h-11 px-4 py-3 mb-3 bg-danger-soft rounded-xl border border-danger/40"
        >
          <Text className="text-danger">Không tải được tổng quan. Chạm để thử lại.</Text>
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
      {completed && summary && (
        <DriverFareSummary
          summary={summary}
          historyLayout={historyLayout}
          bookings={page?.items}
          hasMoreBookings={page?.hasNextPage}
        />
      )}
      <TripSection
        title={completed ? 'Đặt chỗ trong chuyến' : 'Khách đã xác nhận'}
        tone="confirmed"
        summary={
          completed
            ? page
              ? `${page.items.length}${page.hasNextPage ? '+' : ''} lượt đặt chỗ`
              : 'Đang tải hành khách'
            : summary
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
            <Text className="text-danger">Không tải được hành khách. Chạm để thử lại.</Text>
          </Pressable>
        )}
        {!page && confirmed.loading && <Text className="text-muted">Đang tải hành khách...</Text>}
        {visibleBookings?.length === 0 && !page?.hasNextPage && (
          <Text className="text-muted">Chưa có khách được xác nhận.</Text>
        )}
        {visibleBookings?.map((booking) => (
          <ConfirmedPassengerItem
            key={booking.id}
            booking={booking}
            historical={completed}
            historyLayout={historyLayout}
            showReport={showReportPerBooking}
          />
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
            <Text className="text-primary font-semibold">Xem thêm hành khách</Text>
          </Pressable>
        )}
      </TripSection>
      <TripSection
        title={completed ? 'Lịch sử ghế theo chặng' : 'Ghế theo chặng'}
        tone="seats"
        summary={
          summary
            ? `Chia sẻ ${summary.totalSeats} ghế · ${intervals.length} đoạn trên tuyến`
            : 'Đang tải ghế theo chặng'
        }
      >
        <Text className="text-muted text-xs mb-3">
          {completed
            ? 'Các điểm trả liên tiếp trong vòng 100 m dọc tuyến có thể được gộp. Mỗi chặng hiển thị số ghế trống thấp nhất.'
            : 'Chỉ đặt chỗ đã xác nhận giữ ghế. Ghế được dùng lại sau điểm trả khách.'}
        </Text>
        {summary &&
          intervals.map((row) => (
            <SeatIntervalItem
              key={`${row.tripLegId}-${row.startFraction}`}
              interval={row}
              total={summary.totalSeats}
            />
          ))}
        {summary && intervals.length === 0 && (
          <Text className="text-muted">Chưa có dữ liệu chặng đường.</Text>
        )}
      </TripSection>
      {historyLayout && (reportBooking || onReview) ? (
        <View className="overflow-hidden rounded-2xl border border-border bg-surface px-4">
          {reportBooking ? (
            <BookingIncidentAction
              bookingId={reportBooking.id}
              listRow
              postTrip={hasConfirmedBooking(reportBooking)}
            />
          ) : null}
          {reportBooking && onReview ? <Divider /> : null}
          {onReview ? <ListRow title="Đánh giá khách" glyph="star" onPress={onReview} /> : null}
        </View>
      ) : null}
    </>
  );
}
