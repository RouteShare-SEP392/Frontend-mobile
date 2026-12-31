import { mapEditInput } from '@/lib/meeting-point-edit';
import { shareStopReview } from '@/lib/stop-review-session';
import { useEffect, useCallback, useMemo, useRef, useState } from 'react';
import { pickupReadiness } from '@/lib/walking';
import { usePickupClock } from './use-pickup-clock';
import { requests } from '@/lib/pending-booking-requests';
import { invalidateTrip } from '@/lib/search-session';
import { useAuth } from '@/context/auth.context';
import { Alert } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQuery } from '@apollo/client/react';
import { CombinedGraphQLErrors } from '@apollo/client/errors';
import * as Crypto from 'expo-crypto';
import type { MapLocation } from '@/constants/map-locations';
import type { BookingApi, BookingPreviewApi, BookingStopOption } from '@/types/booking-api';
import type { TripDetail } from '@/types/trip-detail';
import { TRIP_DETAIL_QUERY } from '@/graphql/queries/trip.queries';
import { BOOKING_PREVIEW_QUERY } from '@/graphql/queries/booking.queries';
import { CREATE_BOOKING_MUTATION } from '@/graphql/mutations/booking.mutations';
import { requestKeyForDraft, type RequestKey } from '@/lib/booking-request-key';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function bookingInput(
  preview: BookingPreviewApi,
  clientRequestId: string,
  walletQuoteReference?: string,
) {
  return {
    clientRequestId,
    ...(walletQuoteReference ? { walletQuoteReference } : {}),
    tripId: preview.tripId,
    acceptedEstimatedTotalVnd: Number(preview.estimatedTotalAmount),
    acceptedPickupTime: preview.plannedPickupTime,
    acceptedPickupSurchargeVnd: preview.estimatedFareDetails?.pickupSurchargeVnd || undefined,
    acceptedRepeatPassengerDiscountPercent: preview.repeatPassengerDiscountPercent || undefined,
    pickup: { latitude: preview.pickupLatitude, longitude: preview.pickupLongitude },
    pickupLabel: preview.pickupLabel,
    pickupTripLegId: preview.pickupTripLegId,
    pickupFraction: preview.pickupFraction,
    dropoff: { latitude: preview.dropoffLatitude, longitude: preview.dropoffLongitude },
    dropoffLabel: preview.dropoffLabel,
    dropoffTripLegId: preview.dropoffTripLegId,
    dropoffFraction: preview.dropoffFraction,
    seatsBooked: preview.seatsBooked,
  };
}

function routePoint(label?: string, lat?: string, lng?: string): MapLocation {
  return {
    label: label?.trim() ?? '',
    latitude: lat?.trim() ? Number(lat) : NaN,
    longitude: lng?.trim() ? Number(lng) : NaN,
  };
}

export function useBookingReview() {
  const { user } = useAuth();
  const account = useRef(user?.id);
  const draftOwner = useRef(user?.id);
  useEffect(() => {
    account.current = user?.id;
    return () => {
      account.current = undefined;
    };
  }, [user?.id]);

  const params = useLocalSearchParams<{
    tripId?: string;
    source?: string;
    viewOption?: string;
    pickupLabel?: string;
    pickupLat?: string;
    pickupLng?: string;
    dropoffLabel?: string;
    dropoffLat?: string;
    dropoffLng?: string;
    seats?: string;
    stopSession?: string;
    publishedStops?: string;
    requestedAt?: string;
    expandedSearch?: string;
    searchedPickup?: string;
    searchedDropoff?: string;
    searchedFare?: string;
    pickupTripLegId?: string;
    pickupFraction?: string;
    dropoffTripLegId?: string;
    dropoffFraction?: string;
  }>();
  const { tripId } = params;
  const router = useRouter();
  const [pickup] = useState<MapLocation>(() =>
    routePoint(params.pickupLabel, params.pickupLat, params.pickupLng),
  );
  const [dropoff] = useState<MapLocation>(() =>
    routePoint(params.dropoffLabel, params.dropoffLat, params.dropoffLng),
  );
  const [seats] = useState(() => Number(params.seats));
  const [searchPassage, setSearchPassage] = useState(() => {
    const { pickupTripLegId, pickupFraction, dropoffTripLegId, dropoffFraction } = params;
    if (!pickupTripLegId || !pickupFraction || !dropoffTripLegId || !dropoffFraction)
      return undefined;
    return { pickupTripLegId, pickupFraction, dropoffTripLegId, dropoffFraction };
  });
  const originalPassage = useRef(searchPassage);
  const [mapEdit, setMapEdit] = useState<ReturnType<typeof mapEditInput>>();
  const submittingRef = useRef(false);
  const requestKey = useRef<RequestKey | null>(null);
  const retryInput = useRef<ReturnType<typeof bookingInput> | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [unknownOutcome, setUnknownOutcome] = useState(false);
  const validTrip =
    !!tripId &&
    UUID.test(tripId) &&
    Math.abs(pickup.latitude) <= 90 &&
    Math.abs(pickup.longitude) <= 180 &&
    Math.abs(dropoff.latitude) <= 90 &&
    Math.abs(dropoff.longitude) <= 180 &&
    Number.isInteger(seats) &&
    seats >= 1 &&
    seats <= 4;
  const {
    data: tripData,
    loading: tripLoading,
    error: tripError,
    refetch: refetchTrip,
  } = useQuery<{ tripDetail: TripDetail }>(TRIP_DETAIL_QUERY, {
    variables: { id: tripId },
    skip: !validTrip,
    fetchPolicy: 'cache-and-network',
  });
  const previewInput = useMemo(
    () => ({
      tripId,
      pickup: { latitude: pickup.latitude, longitude: pickup.longitude },
      pickupLabel: pickup.label,
      dropoff: { latitude: dropoff.latitude, longitude: dropoff.longitude },
      dropoffLabel: dropoff.label,
      seatsBooked: seats,
      ...(params.requestedAt
        ? { requestedAt: params.requestedAt, expandedSearch: params.expandedSearch === 'true' }
        : {}),
      ...(searchPassage ? { searchPassage } : {}),
      ...mapEdit,
    }),
    [
      tripId,
      pickup,
      dropoff,
      seats,
      searchPassage,
      mapEdit,
      params.requestedAt,
      params.expandedSearch,
    ],
  );
  const { data, loading, error, refetch } = useQuery<{ bookingPreview: BookingPreviewApi }>(
    BOOKING_PREVIEW_QUERY,
    {
      variables: { input: previewInput },
      skip: !validTrip,
      notifyOnNetworkStatusChange: true,
      fetchPolicy: 'network-only',
    },
  );
  const [create] = useMutation<{ createBooking: BookingApi }>(CREATE_BOOKING_MUTATION);
  const [walletSelection, setWalletSelection] = useState<string>();
  const returningFromWallet = useRef(false);
  useFocusEffect(
    useCallback(() => {
      if (!returningFromWallet.current) return;
      returningFromWallet.current = false;
      void refetch().catch(() => undefined);
    }, [refetch]),
  );
  const result = data?.bookingPreview;
  const wrongPassage =
    !loading &&
    result &&
    searchPassage &&
    (result.pickupTripLegId !== searchPassage.pickupTripLegId ||
      result.dropoffTripLegId !== searchPassage.dropoffTripLegId ||
      Number(result.pickupFraction) !== Number(searchPassage.pickupFraction) ||
      Number(result.dropoffFraction) !== Number(searchPassage.dropoffFraction));
  const preview =
    !loading &&
    !error &&
    !wrongPassage &&
    result &&
    result.tripId === tripId &&
    result.pickupLabel === pickup.label &&
    result.dropoffLabel === dropoff.label &&
    result.requestedPickupLatitude === pickup.latitude &&
    result.requestedPickupLongitude === pickup.longitude &&
    result.requestedDropoffLatitude === dropoff.latitude &&
    result.requestedDropoffLongitude === dropoff.longitude &&
    result.seatsBooked === seats
      ? result
      : null;
  const changedStop = useRef(false);
  useEffect(() => {
    if (
      (changedStop.current || params.viewOption === '1') &&
      preview &&
      params.stopSession &&
      user?.id &&
      draftOwner.current === user.id
    ) {
      shareStopReview(params.stopSession, preview);
      changedStop.current = false;
    }
  }, [params.stopSession, params.viewOption, preview, user?.id]);
  const timeChanged =
    preview &&
    ((params.searchedPickup &&
      Date.parse(params.searchedPickup) !== Date.parse(preview.plannedPickupTime)) ||
      (params.searchedDropoff &&
        Date.parse(params.searchedDropoff) !== Date.parse(preview.plannedDropoffTime)));
  const fareChanged =
    preview &&
    params.searchedFare &&
    Number(params.searchedFare) !== Number(preview.estimatedTotalAmount);
  const changedFields = [timeChanged && 'giờ đón/trả', fareChanged && 'tổng dự kiến']
    .filter(Boolean)
    .join(' và ');
  const trip = tripData?.tripDetail;
  const selectStopOption = ({
    pickupTripLegId,
    pickupFraction,
    dropoffTripLegId,
    dropoffFraction,
  }: BookingStopOption) => {
    if (submittingRef.current || retryInput.current) return;
    setWalletSelection(undefined);
    requestKey.current = null;
    changedStop.current = true;
    setSearchPassage({ pickupTripLegId, pickupFraction, dropoffTripLegId, dropoffFraction });
  };
  const now = usePickupClock();
  const readiness = preview
    ? pickupReadiness(preview.plannedPickupTime, now, preview.pickupWalk)
    : null;
  const acceptedTotal = preview?.estimatedTotalAmount;
  const acceptedPickupTime = preview?.plannedPickupTime;
  const acceptedSurcharge = preview?.estimatedFareDetails?.pickupSurchargeVnd;
  const acceptedDiscount = preview?.repeatPassengerDiscountPercent || undefined;
  const walletQuote = preview?.walletQuote;
  const walletSelected = walletSelection !== undefined;
  const walletQuoteChanged = walletSelected && walletSelection !== walletQuote?.reference;
  const walletShortfall =
    walletSelected && walletQuote
      ? BigInt(walletQuote.maximumVnd) - BigInt(walletQuote.availableVnd)
      : 0n;
  const signature = useMemo(
    () =>
      JSON.stringify([
        tripId,
        pickup,
        dropoff,
        seats,
        acceptedTotal,
        searchPassage,
        acceptedPickupTime,
        acceptedDiscount,
        acceptedSurcharge,
        walletSelection,
      ]),
    [
      tripId,
      pickup,
      dropoff,
      seats,
      acceptedTotal,
      searchPassage,
      acceptedPickupTime,
      acceptedDiscount,
      acceptedSurcharge,
      walletSelection,
    ],
  );

  const submit = async () => {
    const owner = user?.id;
    if (!owner || owner !== account.current || owner !== draftOwner.current) return;
    if (submittingRef.current || (!preview && !retryInput.current)) return;
    if (!retryInput.current && preview) {
      if (Date.parse(preview.plannedPickupTime) <= Date.now()) {
        Alert.alert('Đã qua giờ đón', 'Vui lòng tìm chuyến khác.');
        return;
      }
      const key = requestKeyForDraft(requestKey.current, signature, Crypto.randomUUID);
      requestKey.current = key;
      if (walletQuoteChanged || walletShortfall > 0n) return;
      retryInput.current = bookingInput(preview, key.id, walletSelection);
    }
    const input = retryInput.current;
    if (!input) return;

    submittingRef.current = true;
    setSubmitting(true);
    try {
      try {
        await requests.add(owner, input.clientRequestId);
      } catch {
        if (unknownOutcome) {
          Alert.alert('Chưa kiểm tra được yêu cầu', 'Vui lòng thử lại khi có thể lưu mã yêu cầu.');
          return;
        }
        retryInput.current = null;
        Alert.alert(
          'Chưa gửi yêu cầu',
          'Không lưu được mã yêu cầu trên thiết bị. Vui lòng thử lại.',
        );
        return;
      }
      if (account.current !== owner) return;
      const result = await create({
        variables: {
          input,
        },
      });
      const id = result.data?.createBooking.id;
      if (!id) throw new Error('missing booking');
      retryInput.current = null;
      if (account.current !== owner) return;
      router.dismissTo('/(tabs)');
      router.push({ pathname: '/booking/[id]', params: { id } });
      void requests.remove(owner, input.clientRequestId).catch(() => undefined);
    } catch (cause) {
      if (account.current !== owner) return;
      if (
        CombinedGraphQLErrors.is(cause) &&
        cause.errors.some((e) =>
          /Không còn đủ ghế|Đã qua thời gian đón|đang mở đặt chỗ/.test(e.message),
        )
      )
        invalidateTrip(input.tripId);

      if (
        CombinedGraphQLErrors.is(cause) &&
        cause.errors.some((item) =>
          /^(Ưu đãi|Tổng dự kiến|Phụ phí.*) đã thay đổi/.test(item.message),
        )
      ) {
        retryInput.current = null;
        void requests.remove(owner, input.clientRequestId).catch(() => undefined);
        setUnknownOutcome(false);
        requestKey.current = null;
        setWalletSelection(undefined);
        Alert.alert('Giá đã thay đổi', 'Vui lòng kiểm tra giá mới và xác nhận lại.');
        void refetch().catch(() => undefined);
      } else if (
        CombinedGraphQLErrors.is(cause) &&
        cause.errors.length > 0 &&
        cause.errors.every((item) =>
          [400, 403, 404, 409, 422].includes(Number(item.extensions?.status)),
        ) &&
        !unknownOutcome
      ) {
        retryInput.current = null;
        void requests.remove(owner, input.clientRequestId).catch(() => undefined);
        setUnknownOutcome(false);
        Alert.alert('Chưa gửi được yêu cầu', cause.errors[0]?.message);
        void refetch().catch(() => undefined);
      } else {
        setUnknownOutcome(true);
        Alert.alert('Chưa xác nhận được kết quả đặt chuyến');
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return {
    router,
    selectStopOption,
    previewInput,
    editedPoints: !!mapEdit,
    applyMapEdit: (next?: BookingPreviewApi) => {
      if (
        submittingRef.current ||
        retryInput.current ||
        account.current !== draftOwner.current ||
        (next && next.tripId !== tripId)
      )
        return;
      const edit = next ? mapEditInput(next) : undefined;
      setWalletSelection(undefined);
      requestKey.current = null;
      setMapEdit(edit);
      setSearchPassage(edit?.searchPassage ?? originalPassage.current);
    },
    viewOption: params.viewOption === '1',
    readiness:
      readiness && readiness.lateMinutes > 0
        ? { ...readiness, message: 'Có thể trễ ' + readiness.lateMinutes + ' phút' }
        : readiness,
    recoveryInput:
      params.publishedStops === '1' && error && !unknownOutcome ? previewInput : undefined,
    hasSearchPassage: Boolean(searchPassage),
    changeSelection: () =>
      params.source === 'segment' ? router.back() : router.navigate('/search'),
    validTrip,
    trip,
    preview,
    walletQuote,
    walletSelected,
    walletQuoteChanged,
    walletShortfall,
    openWallet: () => {
      returningFromWallet.current = true;
      router.push('/wallet-detail');
    },
    selectWallet: (selected: boolean) => {
      if (submittingRef.current || retryInput.current) return;
      setWalletSelection(selected ? walletQuote?.reference : undefined);
    },
    seats,
    pickup,
    dropoff,
    submitting,
    unknownOutcome,
    loading,
    changedFields,
    error: error || (wrongPassage ? new Error('Chặng đã chọn không còn khớp.') : undefined),
    refetch,
    submit,
    tripLoading,
    tripError,
    refetchTrip,
  };
}
