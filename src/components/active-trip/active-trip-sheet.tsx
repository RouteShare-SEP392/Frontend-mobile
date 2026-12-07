import { PassengerDriverDetails } from './passenger-driver-details';
import { PassengerTripCancel } from './passenger-trip-cancel';
import { ActiveTripNextStop } from './active-trip-next-stop';
import { DriverJourneyActions } from './driver-journey-actions';
import { driverActions } from '@/lib/journey-actions';
import { PassengerBoardingCode } from './passenger-boarding-code';
import React from 'react';
import { Text, View, Pressable, ScrollView } from 'react-native';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import type { ActiveTripView } from '@/types/active-trip';
import {
  activeTime,
  groupMilestones,
  currentVehiclePosition,
} from '@/lib/active-trip-presentation';
import { DriverRequestSection } from '@/components/booking/driver-request-section';
import { BookingPaymentPanel } from '@/components/booking/booking-payment-panel';
import { EarlyDropoffDialog } from './early-dropoff-dialog';
import { DriverTripMenu } from './driver-trip-menu';
import { RepeatPassengerAction } from '@/components/booking/repeat-passenger-action';
import { colors } from '@/theme/colors';
export function ActiveTripSheet({
  view,
  now,
  onRefresh,
  onComplete,
  onOpenRequests,
  nativeScroll = false,
}: {
  view: ActiveTripView;
  now: number;
  onRefresh: () => Promise<unknown>;
  onComplete: () => Promise<unknown>;
  onOpenRequests?: () => void;
  nativeScroll?: boolean;
}) {
  const ScrollContainer = nativeScroll ? ScrollView : BottomSheetScrollView;
  const [showRequests, setShowRequests] = React.useState(false);
  const fresh =
    !!currentVehiclePosition(view.position, view.gpsMaxAgeSeconds, now) &&
    view.positionQuality === 'USABLE';
  const next = view.milestones[0];
  const upcoming = groupMilestones(
    view.milestones.filter((m) => view.role !== 'DRIVER' || m.id !== next?.id),
  );
  const actions = view.role === 'DRIVER' ? driverActions(view, now) : [];
  const atThisPoint = groupMilestones(view.milestones)[0]?.items.filter((m) => m.bookingId) ?? [];
  const collection =
    view.role === 'DRIVER' &&
    view.uncollectedBookings?.map((b) => (
      <View key={b.bookingId}>
        <View className="flex-row items-center justify-between mt-4">
          <Text className="font-semibold text-ink flex-1" numberOfLines={1}>
            {b.passengerName}
          </Text>
          <RepeatPassengerAction bookingId={b.bookingId} />
        </View>
        <BookingPaymentPanel
          booking={{
            ...b,
            id: b.bookingId,
            fareStatus: 'FINALIZED',
            totalAmount: b.totalAmount,
            collectionState: 'UNCONFIRMED',
            supportsDropoffSettlement: true,
          }}
          isOwnerDriver
        />
      </View>
    ));
  // At the final step the driver settles fares first, so the irreversible end action sits last.
  const finishing = actions.length > 0 && actions.every((a) => a === 'COMPLETE');
  return (
    <ScrollContainer
      style={{ flex: 1 }}
      contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 4, paddingBottom: 40 }}
    >
      {view.role === 'PASSENGER' && view.bookingId && (
        <PassengerDriverDetails bookingId={view.bookingId} tripId={view.tripId} />
      )}
      {view.role === 'PASSENGER' && (
        <Text className="text-xl font-bold text-ink">
          {view.boardedAt
            ? 'Bạn đang trên xe'
            : view.milestones.find((m) => m.type === 'PICKUP')?.arrivedAt
              ? 'Xe đã đến điểm đón'
              : 'Xe đang tới đón bạn'}
        </Text>
      )}

      {view.role === 'DRIVER' && (
        <ActiveTripNextStop
          view={view}
          fresh={fresh}
          menu={
            <DriverTripMenu
              tripId={view.tripId}
              canCancel={!!view.canCancelBeforeBoarding}
              canReportBreakdown={!!view.supportsDropoffSettlement}
              onChanged={onRefresh}
            />
          }
        />
      )}
      {!fresh && view.role === 'DRIVER' && (
        <Text className="text-warning-text mt-3">
          {view.positionQuality === 'OFF_ROUTE'
            ? 'Xe đang ngoài tuyến dự kiến.'
            : 'Vị trí xe chưa cập nhật.'}{' '}
          Giờ xe tới đang cập nhật.
        </Text>
      )}
      {view.role === 'PASSENGER' && (
        <Text className="text-xs text-muted mt-1">
          {view.positionQuality === 'OFF_ROUTE'
            ? 'Xe đang ngoài tuyến dự kiến.'
            : fresh && view.position
              ? `Vị trí xe cập nhật lúc ${activeTime(view.position.sampledAt)}`
              : 'Đang chờ vị trí từ thiết bị tài xế.'}
        </Text>
      )}
      {next && view.role === 'PASSENGER' && (
        <View className="bg-primary-soft rounded-2xl p-4 mt-4 border border-primary-border">
          <Text className="font-bold text-primary">
            Điểm tiếp theo ·{' '}
            {next.type === 'PICKUP'
              ? 'Đón khách'
              : next.type === 'DROPOFF'
                ? 'Điểm trả'
                : next.type === 'REST'
                  ? 'Nghỉ'
                  : 'Điểm đến'}
          </Text>
          {!!next.passengerName && (
            <Text className="font-bold text-ink mt-2">
              {next.passengerName} · {next.seats} chỗ
            </Text>
          )}
          <Text className="text-ink mt-1">{next.label}</Text>
          {!!next.appointment && (
            <Text className="mt-1 text-ink">Giờ hẹn: {activeTime(next.appointment)}</Text>
          )}
          <Text className="text-ink">
            Xe dự kiến tới: {fresh ? activeTime(next.eta) : 'Đang cập nhật'}
          </Text>
          {fresh && view.distanceToNextMeters != null && (
            <Text className="text-muted">{(view.distanceToNextMeters / 1000).toFixed(1)} km</Text>
          )}
        </View>
      )}
      {view.role === 'DRIVER' && atThisPoint.length > 1 && (
        <Text className="text-xs text-muted mt-2">
          Cùng điểm này · {atThisPoint.length} đặt chỗ · Trả khách trước, đón khách sau
        </Text>
      )}
      {view.role === 'DRIVER' && view.pendingCount > 0 && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Yêu cầu chờ duyệt: ${view.pendingCount}. Xem yêu cầu`}
          onPress={() => {
            setShowRequests(true);
            onOpenRequests?.();
          }}
          className="min-h-11 flex-row items-center gap-2 mt-1"
        >
          <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: colors.danger }} />
          <Text className="text-sm text-muted">Yêu cầu chờ duyệt</Text>
          <Text className="text-sm font-semibold text-primary">{view.pendingCount}</Text>
          <Text className="text-sm font-semibold text-primary ml-auto">Xem ›</Text>
        </Pressable>
      )}
      {finishing && collection}
      {view.role === 'DRIVER' && (
        <DriverJourneyActions
          key={next?.id}
          view={view}
          now={now}
          onRefresh={onRefresh}
          onComplete={onComplete}
        />
      )}
      {!finishing && collection}
      {view.role === 'PASSENGER' && !view.boardedAt && view.bookingId && (
        <PassengerBoardingCode bookingId={view.bookingId} />
      )}
      {view.role === 'PASSENGER' &&
        view.status === 'IN_PROGRESS' &&
        !view.boardedAt &&
        view.bookingId && (
          <PassengerTripCancel
            bookingId={view.bookingId}
            userId={view.viewerId}
            onRefresh={onRefresh}
          />
        )}
      {view.supportsDropoffSettlement &&
        view.role === 'PASSENGER' &&
        view.boardedAt &&
        view.bookingId && (
          <EarlyDropoffDialog
            bookingId={view.bookingId}
            isDriver={false}
            position={fresh ? view.position : null}
            onChanged={onRefresh}
          />
        )}
      {view.supportsDropoffSettlement && view.role === 'DRIVER' && (
        <>
          {view.milestones
            .filter(
              (m) =>
                m.type === 'DROPOFF' &&
                m.bookingId &&
                !view.milestones.some((p) => p.type === 'PICKUP' && p.bookingId === m.bookingId),
            )
            .map((m) => (
              <View key={`early:${m.bookingId}`}>
                <Text className="text-sm text-muted mt-2">{m.passengerName}</Text>
                <EarlyDropoffDialog
                  bookingId={m.bookingId!}
                  isDriver
                  position={fresh ? view.position : null}
                  onChanged={onRefresh}
                />
              </View>
            ))}
        </>
      )}
      {showRequests &&
        view.role === 'DRIVER' &&
        (fresh ? (
          <DriverRequestSection
            tripId={view.tripId}
            pendingCount={view.pendingCount}
            onChanged={onRefresh}
          />
        ) : (
          <Text className="text-warning-text">Cần cập nhật vị trí xe trước khi duyệt.</Text>
        ))}
      {upcoming.length > 0 && (
        <Text className="font-bold text-ink mt-5 mb-2">Các điểm tiếp theo</Text>
      )}
      {upcoming.map((g) => (
        <View key={g.id} className="border-b border-border py-3">
          {g.items.map((m) => (
            <View key={m.id} className="mb-2 flex-row gap-3">
              <View
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: 10,
                  borderWidth: 1,
                  borderColor: colors.borderStrong,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginTop: 2,
                }}
              >
                <Text style={{ fontSize: 10, color: colors.textSecondary }}>
                  {m.type === 'REST'
                    ? 'Ⅱ'
                    : m.type === 'PICKUP'
                      ? '↑'
                      : m.type === 'DROPOFF'
                        ? '↓'
                        : '⚑'}
                </Text>
              </View>
              <View className="flex-1">
                <Text className="font-semibold text-ink">
                  {m.type === 'PICKUP'
                    ? 'Đón'
                    : m.type === 'DROPOFF'
                      ? 'Trả'
                      : m.type === 'REST'
                        ? 'Nghỉ'
                        : 'Đến'}{' '}
                  · {m.label}
                </Text>
                {m.passengerName && (
                  <Text className="text-ink">
                    {m.passengerName} · {m.seats} chỗ
                  </Text>
                )}
                {m.appointment && (
                  <Text className="text-muted">
                    Hẹn {activeTime(m.appointment)} · Xe tới{' '}
                    {fresh ? activeTime(m.eta) : 'Đang cập nhật'}
                  </Text>
                )}
              </View>
            </View>
          ))}
        </View>
      ))}
    </ScrollContainer>
  );
}
