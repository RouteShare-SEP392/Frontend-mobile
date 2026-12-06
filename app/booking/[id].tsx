import { hasConfirmedBooking } from '@/lib/booking-status-copy';
import { BookingIncidentAction } from '@/features/booking-chat/booking-incident-action';
import React, { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { BookingCancelModal } from '@/components/booking/booking-cancel-modal';
import { BookingDetailSummary } from '@/components/booking/booking-detail-summary';
import { BookingHistorySummary } from '@/components/booking/booking-history-summary';
import { BookingPaymentPanel } from '@/components/booking/booking-payment-panel';
import { BookingWalletStatus } from '@/components/payment/booking-wallet-status';
import { BookingReceiptAction } from '@/components/booking/booking-receipt-action';
import { BookingTransferAction } from '@/components/booking/booking-transfer-action';
import { BookingReviewAction } from '@/components/reviews/booking-review-action';
import { Button } from '@/components/ui/button';
import { Divider, ListRow } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';
import { UberGlyph } from '@/components/ui/uber-glyph';
import { formatVietnamDisplayDate, formatVietnamDisplayTimestamp } from '@/lib/trip-calendar';
import { ScreenHeader } from '@/components/ui/screen-header';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { useBookingDetail } from '@/hooks/use-booking-detail';
import { useRebookTrip } from '@/hooks/use-rebook-trip';
import { bookingRebookRoute } from '@/lib/booking-list-adapter';

export default function BookingDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const rebook = useRebookTrip();
  const {
    booking,
    trip,
    isDriverOfTrip,
    loading,
    error,
    refetch,
    historical,
    showCancel,
    setShowCancel,
    cancelling,
    confirmCancel,
    canCancel,
    openReplacementTrip,
    currentUserId,
  } = useBookingDetail(id);
  const bookingTitle =
    formatVietnamDisplayTimestamp(booking?.requestedAt) ||
    formatVietnamDisplayDate(booking?.plannedPickupTime);
  const rebookRoute = historical && booking ? bookingRebookRoute(booking) : undefined;
  const reviewKey = `${currentUserId ?? ''}:${booking?.id ?? ''}`;
  const [reviewRating, setReviewRating] = useState<{ key: string; rating: number | null }>();
  const showStarsInHeader = historical && booking?.status === 'COMPLETED';
  const onReviewRating = useCallback(
    (rating: number | null) => setReviewRating({ key: reviewKey, rating }),
    [reviewKey],
  );

  return (
    <Screen
      background="surface"
      scroll={!!booking}
      contentClassName="p-4 pb-9"
      header={
        <ScreenHeader
          title={bookingTitle}
          centered
          onBack={() => (router.canGoBack() ? router.back() : router.dismissTo('/(tabs)'))}
          right={
            <Pressable
              onPress={() => router.dismissTo('/(tabs)')}
              accessibilityRole="button"
              accessibilityLabel="Về trang chủ"
              className="h-11 w-11 items-center justify-center"
            >
              <UberGlyph name="home" size={24} tone="primary" />
            </Pressable>
          }
        />
      }
    >
      {(loading && !booking) || isDriverOfTrip ? <LoadingState /> : null}
      {!isDriverOfTrip && (error || (!loading && !booking)) ? (
        <ErrorState
          message="Không xem được đặt chỗ này. Vui lòng kiểm tra tài khoản hoặc thử lại."
          retryLabel="Tải lại"
          onRetry={() => void refetch()}
        />
      ) : null}
      {!isDriverOfTrip && showCancel && booking && !booking.boardedAt ? (
        <BookingCancelModal
          busy={cancelling}
          onClose={() => setShowCancel(false)}
          onConfirm={confirmCancel}
        />
      ) : null}
      {booking && !isDriverOfTrip ? (
        <>
          <BookingWalletStatus booking={booking} refresh={refetch} />
          {booking.replacementTripId ? (
            <Pressable
              accessibilityRole="button"
              onPress={openReplacementTrip}
              className="bg-warning-soft border border-warning/40 rounded-2xl p-4 mb-4"
            >
              <Text className="font-bold text-warning-text">Tài xế đã cập nhật chuyến đi</Text>
              <Text className="text-warning-text mt-1">
                Xem chuyến thay thế và chọn chặng để đặt lại →
              </Text>
            </Pressable>
          ) : null}
          {historical ? (
            <BookingHistorySummary
              booking={booking}
              trip={trip}
              reviewRating={
                showStarsInHeader && reviewRating?.key === reviewKey ? reviewRating.rating : null
              }
            />
          ) : (
            <BookingDetailSummary
              booking={booking}
              stops={trip?.stops ?? []}
              driverAvatarUrl={trip?.driver?.avatarUrl}
              driverStats={trip?.driver}
              vehiclePhotoUrl={trip?.vehicle?.photoUrl}
              vehicleType={trip?.vehicle?.vehicleType}
            />
          )}
          {booking.fareStatus === 'FINALIZED' &&
          booking.supportsDropoffSettlement &&
          (!historical || trip?.driver?.id === currentUserId) ? (
            <BookingPaymentPanel
              booking={booking}
              isOwnerDriver={!!currentUserId && trip?.driver?.id === currentUserId}
            />
          ) : null}
          {historical &&
          currentUserId &&
          trip?.driver?.id !== currentUserId &&
          booking.supportsDropoffSettlement &&
          booking.fareStatus === 'FINALIZED' &&
          Number.isInteger(Number(booking.totalAmount)) &&
          Number(booking.totalAmount) > 0 &&
          booking.collectionState !== 'RECEIVED' &&
          booking.collectionState !== 'NOT_REQUIRED' ? (
            <BookingTransferAction
              key={`${currentUserId}:${booking.id}`}
              bookingId={booking.id}
              driver={false}
            />
          ) : null}
          {booking.alightedAt && booking.status !== 'CANCELLED' ? (
            <BookingReviewAction
              key={`${currentUserId}:${booking.id}`}
              bookingId={booking.id}
              autoInvite
              onRating={showStarsInHeader ? onReviewRating : undefined}
            />
          ) : null}
          {!historical && booking.alightedAt && hasConfirmedBooking(booking) ? (
            <BookingIncidentAction bookingId={booking.id} listRow postTrip />
          ) : null}
          {canCancel ? (
            <Button
              variant="danger"
              size="lg"
              fullWidth
              loading={cancelling}
              onPress={() => setShowCancel(true)}
              accessibilityLabel="Hủy đặt chỗ"
            >
              Hủy đặt chỗ
            </Button>
          ) : null}
          {historical ? (
            <View className="mt-2">
              {currentUserId &&
              !isDriverOfTrip &&
              booking.alightedAt &&
              booking.fareStatus === 'FINALIZED' &&
              booking.collectionState === 'RECEIVED' &&
              Number(booking.totalAmount) > 0 ? (
                <>
                  <BookingReceiptAction
                    key={`${reviewKey}:${reviewRating?.key === reviewKey ? (reviewRating.rating ?? '') : ''}`}
                    bookingId={booking.id}
                  />
                  <Divider />
                </>
              ) : null}
              <BookingIncidentAction
                bookingId={booking.id}
                listRow
                postTrip={hasConfirmedBooking(booking)}
              />
              <Divider />
              <ListRow
                title="Đặt lại"
                glyph="repeat"
                subtitle={rebookRoute ? undefined : 'Thiếu thông tin điểm đón hoặc điểm trả'}
                disabled={!rebookRoute}
                onPress={rebookRoute ? () => rebook(rebookRoute) : undefined}
              />
            </View>
          ) : (
            <Text selectable className="text-xs text-muted text-center mt-4">
              Mã đặt chỗ · {booking.bookingCode}
            </Text>
          )}
        </>
      ) : null}
    </Screen>
  );
}
