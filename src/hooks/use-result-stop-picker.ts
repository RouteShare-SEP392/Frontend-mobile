import { passageKey } from '@/lib/grouped-options';
import { newStopSession, subscribeToStopReview } from '@/lib/stop-review-session';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useQuery, useApolloClient } from '@apollo/client/react';
import { BOOKING_STOP_CHOICES, BOOKING_PREVIEW_QUERY } from '@/graphql/queries/booking.queries';
import type { BookingPreviewApi, BookingStopOption } from '@/types/booking-api';
import type { BookingMatch, bookingSearchInput } from '@/lib/booking-api-adapter';

type Passage = Pick<
  BookingMatch,
  'pickupTripLegId' | 'pickupFraction' | 'dropoffTripLegId' | 'dropoffFraction'
>;
type State = {
  page?: object;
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
  page?: { searchTrips: { trip: { id: string }; suggestedOptions?: BookingMatch[] }[] },
) {
  const client = useApolloClient();
  const serial = useRef(0);
  const [session, setSession] = useState(newStopSession);
  const [state, setState] = useState<State>();
  const [choices, setChoices] = useState<
    Record<string, { preview: BookingPreviewApi; page?: object }>
  >({});
  const latestPage = useRef(page);
  useEffect(() => {
    latestPage.current = page;
    serial.current++;
  }, [page]);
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
      const currentPage = latestPage.current;
      invalidate();
      setState(undefined);
      setChoices((prev) => ({ ...prev, [preview.tripId]: { preview, page: currentPage } }));
    });
    return () => {
      unsubscribe();
      invalidate();
    };
  }, [session]);
  const picker = state?.key === key && state?.page === page ? state : undefined;
  const close = () => {
    serial.current++;
    setState(undefined);
  };

  const loadExact = useCallback(
    async (tripId: string, passage: Passage) => {
      if (!input) throw Error();
      const { pickupTripLegId, pickupFraction, dropoffTripLegId, dropoffFraction } = passage;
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

      return preview;
    },
    [client, input, from, to],
  );
  const checked = useRef(new WeakMap<object, object>());
  useEffect(() => {
    if (!page) return;
    for (const row of page.searchTrips) {
      const id = row.trip.id;
      const saved = choices[id];
      if (
        !saved ||
        saved.page === page ||
        row.suggestedOptions?.some((o) => passageKey(o) === passageKey(saved.preview))
      )
        continue;
      if (checked.current.get(saved) === page) continue;
      checked.current.set(saved, page);
      void loadExact(id, saved.preview)
        .then((preview) => {
          if (latestPage.current === page)
            setChoices((prev) =>
              prev[id] === saved ? { ...prev, [id]: { preview, page } } : prev,
            );
        })
        .catch(() => {
          /* The unavailable selection stays visible for explicit replacement. */
        });
    }
  }, [choices, page, loadExact]);
  async function request(tripId: string, passage: Passage, apply = false) {
    if (!key || !input) return;
    const token = ++serial.current;
    const { pickupTripLegId, pickupFraction, dropoffTripLegId, dropoffFraction } = passage;
    const current = { page, key, tripId, preview: apply ? picker?.preview : undefined };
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
          page,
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
      const preview = await loadExact(tripId, passage);
      if (token !== serial.current || page !== latestPage.current) return;
      setChoices((prev) => ({ ...prev, [tripId]: { preview, page } }));
      close();
      return preview;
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
  }>(BOOKING_STOP_CHOICES, { variables: { input }, fetchPolicy: 'no-cache' });
}
