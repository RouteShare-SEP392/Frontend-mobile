import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useApolloClient } from '@apollo/client/react';
import { CombinedGraphQLErrors } from '@apollo/client/errors';
import { MapPickerModal } from '@/components/map/map-picker-modal.shared';
import type { MapLocation } from '@/constants/map-locations';
import { BOOKING_PREVIEW_QUERY } from '@/graphql/queries/booking.queries';
import type { useBookingReview } from '@/hooks/use-booking-review';
import { mapEditInput, matchesEditedPassage, type MeetingSide } from '@/lib/meeting-point-edit';
import { haversineDistanceMeters } from '@/lib/geo';
import { storedTripMap } from '@/lib/stored-trip-itinerary';
import { formatVietnamDisplayTimestamp } from '@/lib/trip-calendar';
import { colors } from '@/theme/colors';
import type { BookingPreviewApi } from '@/types/booking-api';
import type { TripDetail } from '@/types/trip-detail';

type Review = ReturnType<typeof useBookingReview>;
type Props = { trip: TripDetail; preview: BookingPreviewApi; review: Review };

export function MeetingPointEditor({ trip, preview, review }: Props) {
  const [side, setSide] = useState<MeetingSide>();
  const line = useMemo(() => storedTripMap(trip).route.polyline, [trip]);
  const locked = review.submitting || review.unknownOutcome;
  if (line.length < 2)
    return <Text className="text-muted mb-3">Chưa tải được tuyến để đổi điểm trên bản đồ.</Text>;
  return (
    <View className="gap-2 mb-3">
      <View className="flex-row flex-wrap gap-2">
        {(['pickup', 'dropoff'] as const).map((which) => (
          <Pressable
            key={which}
            accessibilityRole="button"
            disabled={locked}
            onPress={() => setSide(which)}
            className="grow min-h-12 justify-center rounded-xl border border-primary bg-surface px-3 py-2 disabled:opacity-40"
          >
            <Text className="font-semibold text-center text-primary">
              {which === 'pickup' ? 'Đổi điểm đón' : 'Đổi điểm trả'}
            </Text>
          </Pressable>
        ))}
      </View>
      {review.editedPoints && (
        <Pressable
          accessibilityRole="button"
          disabled={locked}
          className="min-h-11 justify-center"
          onPress={() => review.applyMapEdit()}
        >
          <Text className="text-primary font-semibold">Dùng lại gợi ý ban đầu</Text>
        </Pressable>
      )}
      {side && !locked && (
        <PointPicker
          key={side}
          side={side}
          line={line}
          preview={preview}
          input={review.previewInput}
          close={() => setSide(undefined)}
          accept={(next) => {
            setSide(undefined);
            review.applyMapEdit(next);
          }}
        />
      )}
    </View>
  );
}

function PointPicker({
  side,
  line,
  preview,
  input,
  close,
  accept,
}: {
  side: MeetingSide;
  line: ReturnType<typeof storedTripMap>['route']['polyline'];
  preview: BookingPreviewApi;
  input: Review['previewInput'];
  close: () => void;
  accept: (next: BookingPreviewApi) => void;
}) {
  const client = useApolloClient();
  const [offset, setOffset] = useState(0);
  const [candidate, setCandidate] = useState<BookingPreviewApi>();
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const request = useRef(0);
  const pickup = side === 'pickup';
  const name = pickup ? 'điểm đón' : 'điểm trả';
  const point = (p: BookingPreviewApi) => ({
    latitude: pickup ? p.pickupLatitude : p.dropoffLatitude,
    longitude: pickup ? p.pickupLongitude : p.dropoffLongitude,
    label:
      (pickup ? p.pickupMeetingLabel : p.dropoffMeetingLabel) || (pickup ? 'Điểm đón' : 'Điểm trả'),
  });
  const initial = useMemo(
    () => ({
      latitude: pickup ? preview.pickupLatitude : preview.dropoffLatitude,
      longitude: pickup ? preview.pickupLongitude : preview.dropoffLongitude,
      label: pickup ? 'Điểm đón' : 'Điểm trả',
    }),
    [pickup, preview],
  );
  useEffect(
    () => () => {
      request.current++;
    },
    [],
  );
  const reset = () => {
    request.current++;
    setBusy(false);
    setCandidate(undefined);
    setError(undefined);
  };
  const confirm = async (location: MapLocation) => {
    if (busy) return;
    if (candidate) {
      accept(candidate);
      return;
    }
    const version = ++request.current;
    setBusy(true);
    setError(undefined);
    try {
      const { data } = await client.query<{ bookingPreview: BookingPreviewApi }>({
        query: BOOKING_PREVIEW_QUERY,
        fetchPolicy: 'no-cache',
        variables: { input: { ...input, ...mapEditInput(preview, side, location) } },
      });
      if (request.current !== version) return;
      const next = data?.bookingPreview;
      if (
        !next ||
        next.tripId !== preview.tripId ||
        next.seatsBooked !== preview.seatsBooked ||
        !matchesEditedPassage(preview, next, side)
      ) {
        setError('Chọn điểm đón trước điểm trả theo chiều xe chạy.');
        return;
      }
      setOffset(Math.round(haversineDistanceMeters(location, point(next))));
      setCandidate(next);
    } catch (cause) {
      if (request.current === version)
        setError(
          CombinedGraphQLErrors.is(cause)
            ? cause.errors[0]?.message || 'Điểm không hợp lệ.'
            : 'Chưa kiểm tra được điểm hẹn. Vui lòng thử lại.',
        );
    } finally {
      if (request.current === version) setBusy(false);
    }
  };
  return (
    <MapPickerModal
      visible
      restRoute={line}
      initialLocation={initial}
      title={pickup ? 'Đổi điểm đón' : 'Đổi điểm trả'}
      onClose={close}
      routeBusy={busy}
      routeError={error}
      onConfirm={confirm}
      meeting={{
        label: candidate ? 'Dùng ' + name + ' này' : 'Kiểm tra ' + name,
        onMove: reset,
        marker: candidate
          ? {
              ...point(candidate),
              title: point(candidate).label,
              variant: 'pin',
              color: pickup ? colors.primary : colors.danger,
            }
          : undefined,
        details: candidate && (
          <View accessibilityLiveRegion="polite" className="rounded-2xl bg-primary-soft gap-1 p-3">
            {offset > 0 && (
              <Text className="text-primary">
                Điểm trên tuyến cách ghim bạn chọn {offset.toLocaleString('vi-VN')} m.
              </Text>
            )}
            <Text className="text-ink">
              Đón · {formatVietnamDisplayTimestamp(candidate.plannedPickupTime)}
            </Text>
            <Text className="text-ink">
              Trả · {formatVietnamDisplayTimestamp(candidate.plannedDropoffTime)}
            </Text>
            <Text className="font-bold text-primary">
              {Number(candidate.estimatedTotalAmount).toLocaleString('vi-VN')} ₫ dự kiến ·{' '}
              {candidate.seatsBooked} chỗ
            </Text>
          </View>
        ),
      }}
    />
  );
}
