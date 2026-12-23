import { newStopSession, subscribeToStopReview } from '@/lib/stop-review-session';
import { useEffect, useRef, useState } from 'react';
import { useQuery, useApolloClient } from '@apollo/client/react';
import { BOOKING_STOP_CHOICES, BOOKING_PREVIEW_QUERY } from '@/graphql/queries/booking.queries';
import type { BookingPreviewApi, BookingStopOption } from '@/types/booking-api';
import type { BookingMatch, bookingSearchInput } from '@/lib/booking-api-adapter';

type Passage = Pick<
  BookingMatch,
  'pickupTripLegId' | 'pickupFraction' | 'dropoffTripLegId' | 'dropoffFraction'
>;
type State = {
  key: string;
  tripId: string;
  preview?: Pick<
    BookingPreviewApi,
    'stopOptions' | 'meetingStopSuggestionLimit' | 'pickupStopId' | 'dropoffStopId'
  >;
  busy: boolean;
  error?: string;
};

export function useResultStopPicker(
  key: string | null,
  input: ReturnType<typeof bookingSearchInput> | undefined,
  from?: string,
  to?: string,
) {
  const client = useApolloClient();
  const serial = useRef(0);
  const [session, setSession] = useState(newStopSession);
  const [state, setState] = useState<State>();
  const [choices, setChoices] = useState<Record<string, BookingPreviewApi>>({});
  const [owner, setOwner] = useState(key);
  if (owner !== key) {
    setOwner(key);
    setSession(newStopSession());
    setChoices({});
    setState(undefined);
  }
  useEffect(() => {
    const invalidate = () => {
      serial.current++;
    };
    const unsubscribe = subscribeToStopReview(session, (preview) => {
      invalidate();
      setState(undefined);
      setChoices((prev) => ({ ...prev, [preview.tripId]: preview }));
    });
    return () => {
      unsubscribe();
      invalidate();
    };
  }, [session]);
  const picker = state?.key === key ? state : undefined;
  const close = () => {
    serial.current++;
    setState(undefined);
  };
  async function request(tripId: string, passage: Passage, apply = false) {
    if (!key || !input) return;
    const token = ++serial.current;
    const { pickupTripLegId, pickupFraction, dropoffTripLegId, dropoffFraction } = passage;
    const current = { key, tripId, preview: apply ? picker?.preview : undefined };
    setState({ ...current, busy: true });
    try {
      if (!apply) {
        const { data } = await client.query<{
          bookingStopChoices: Pick<BookingPreviewApi, 'stopOptions' | 'meetingStopSuggestionLimit'>;
        }>({
          query: BOOKING_STOP_CHOICES,
          fetchPolicy: 'no-cache',
          context: { queryDeduplication: false },
          variables: {
            input: {
              tripId,
              pickup: input.origin,
              dropoff: input.destination,
              pickupLabel: from,
              dropoffLabel: to,
              seatsBooked: input.seatsNeeded,
              requestedAt: input.departureTime,
              expandedSearch: !!input.timeWindowMinutes,
            },
          },
        });
        if (token !== serial.current) return;
        const choices = data?.bookingStopChoices;
        if (!choices?.stopOptions?.length) throw Error();
        const match = choices.stopOptions.find(
          (o) =>
            o.pickupTripLegId === pickupTripLegId &&
            o.dropoffTripLegId === dropoffTripLegId &&
            Number(o.pickupFraction) === Number(pickupFraction) &&
            Number(o.dropoffFraction) === Number(dropoffFraction),
        );
        setState({
          key,
          tripId,
          preview: {
            ...choices,
            pickupStopId: match?.pickupStopId,
            dropoffStopId: match?.dropoffStopId,
          },
          busy: false,
          error: match ? undefined : 'Điểm hẹn cũ không còn hợp lệ. Vui lòng chọn lại.',
        });
        return;
      }
      const response = await client.query<{ bookingPreview: BookingPreviewApi }>({
        query: BOOKING_PREVIEW_QUERY,
        fetchPolicy: 'no-cache',
        context: { queryDeduplication: false },
        variables: {
          input: {
            tripId,
            pickup: input.origin,
            dropoff: input.destination,
            pickupLabel: from,
            dropoffLabel: to,
            seatsBooked: input.seatsNeeded,
            requestedAt: input.departureTime,
            expandedSearch: !!input.timeWindowMinutes,
            searchPassage: { pickupTripLegId, pickupFraction, dropoffTripLegId, dropoffFraction },
          },
        },
      });
      if (token !== serial.current) return;
      const preview = response.data?.bookingPreview;
      if (
        !preview ||
        preview.tripId !== tripId ||
        preview.pickupTripLegId !== pickupTripLegId ||
        preview.dropoffTripLegId !== dropoffTripLegId ||
        Number(preview.pickupFraction) !== Number(pickupFraction) ||
        Number(preview.dropoffFraction) !== Number(dropoffFraction) ||
        !preview.stopOptions?.length
      )
        throw Error();
      setChoices((prev) => ({ ...prev, [tripId]: preview }));
      close();
    } catch {
      if (token === serial.current)
        setState({
          ...current,
          busy: false,
          error: 'Không thể cập nhật điểm hẹn. Vui lòng thử lại hoặc làm mới kết quả.',
        });
    }
  }
  return {
    session,
    picker,
    choices,
    close,
    request,
    apply: (option: BookingStopOption) => picker && request(picker.tripId, option, true),
  };
}

export function useRecoveryChoices(input: object) {
  return useQuery<{
    bookingStopChoices: Pick<BookingPreviewApi, 'stopOptions' | 'meetingStopSuggestionLimit'>;
  }>(BOOKING_STOP_CHOICES, { variables: { input }, fetchPolicy: 'no-cache' }).data
    ?.bookingStopChoices;
}
