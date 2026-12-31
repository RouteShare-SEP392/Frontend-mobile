import { recurringCalendar } from '@/lib/recurring-calendar';
import { randomUUID } from 'expo-crypto';
import { useTripEditWindow } from './use-trip-edit-window';
import { useDriverTripChange } from './use-driver-trip-change';
import { gql } from '@apollo/client';
import { TRIP_DETAIL_QUERY } from '@/graphql/queries/trip.queries';
import type { TripDetail } from '@/types/trip-detail';
import {
  SAVE_RECURRING_TEMPLATE,
  RECURRING_TEMPLATE_DRAFT,
  type RecurringTemplateDraft,
  type SaveRecurringVariables,
  type RecurringTemplate,
} from '@/graphql/recurring/recurring-trips';
import {
  isDefinitiveTripRejection,
  isPublicationWalletError,
  publishTripError,
  tripRouteError,
} from '@/lib/publish-trip-errors';
import { usePublishBaseline } from './use-publish-baseline';
import { usePublishWallet } from '@/hooks/use-publish-wallet';
import {
  waypointInsertionIndex,
  nearestRoutePoint,
  parseAllowedArea,
  isPointInAllowedArea,
} from '@/lib/route-proximity';
import { useState, useMemo, useCallback, useRef, useEffect, useLayoutEffect } from 'react';
import { useMutation, useLazyQuery, useQuery } from '@apollo/client/react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { type VehicleItem } from '@/graphql/queries/driver.queries';
import { PREVIEW_TRIP_ROUTE_QUERY } from '@/graphql/queries/routing.queries';
import { APP_SETTINGS_QUERY, type AppSettingsResult } from '@/graphql/queries/settings.queries';
import { usePublishWaypoints } from './use-publish-waypoints';
import { combineVietnamDateTime, computePublishSchedule } from '@/lib/publish-trip-schedule';
import { isWithinTripHorizon } from '@/lib/trip-calendar';
import type { PublishRouteData } from '@/types/publish-trip';
import { CREATE_TRIP_MUTATION } from '@/graphql/mutations/trip.mutations';
import type { GeoAddress } from '@/types/trip';

export type PublishWizardStep = 1 | 2 | 3 | 4 | 5;

interface PreviewRouteData {
  previewTripRoute: PublishRouteData;
}

export function usePublishTrip(
  vehicles: VehicleItem[],
  loadingVehicles: boolean,
  refreshEligibility?: () => Promise<unknown>,
) {
  const router = useRouter();
  const showWalletBlock = usePublishWallet();
  const params = useLocalSearchParams<{
    recurring?: string;
    editTripId?: string;
    recurringTemplateId?: string;
  }>();
  const editingTrip = Boolean(params.editTripId);
  const editingRecurringTemplate = Boolean(params.recurringTemplateId);
  const recurring = !editingTrip && (editingRecurringTemplate || params.recurring === '1');
  const [loadTemplateDraft, templateQuery] = useLazyQuery<{
    recurringTripTemplateDraft: RecurringTemplateDraft;
  }>(RECURRING_TEMPLATE_DRAFT, { fetchPolicy: 'network-only' });
  const seededTemplate = useRef<string | null>(null);
  const changeFlow = useDriverTripChange();
  const [loadEditTrip, editQuery] = useLazyQuery<{ tripDetail: TripDetail }>(TRIP_DETAIL_QUERY, {
    fetchPolicy: 'network-only',
  });
  const editWindow = useTripEditWindow(editQuery.data?.tripDetail);
  const seededTrip = useRef<string | null>(null);
  useEffect(() => {
    if (changeFlow.result)
      router.replace({
        pathname: '/published-trip-detail',
        params: { id: changeFlow.result.replacementTripId ?? changeFlow.result.tripId },
      });
  }, [changeFlow.result, router]);
  const [recurringWeekdays, setRecurringWeekdays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [saveTemplate, { loading: savingTemplate }] = useMutation<
    {
      saveRecurringTripTemplate: RecurringTemplate;
    },
    SaveRecurringVariables
  >(SAVE_RECURRING_TEMPLATE);
  const templateSaveRequest = useRef<{
    key: string;
    variables: SaveRecurringVariables;
    uncertain: boolean;
  } | null>(null);
  const [templateSaveUncertain, setTemplateSaveUncertain] = useState(false);
  const [preparedRecurring, setPreparedRecurring] = useState<{
    key: string;
    template: RecurringTemplate;
  } | null>(null);
  const baseline = usePublishBaseline();
  const invalidateBaseline = baseline.invalidate;
  const [currentStep, setCurrentStep] = useState<PublishWizardStep>(1);

  // Step 1: Vehicle & Seats
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('');
  const [requestedSeats, setSeatsOffered] = useState<number>(3);
  const [requestedLuggage, setLuggageAllowed] = useState<
    'NO_LUGGAGE' | 'SMALL' | 'MEDIUM' | 'LARGE'
  >('MEDIUM');
  const [isInstantBooking, setIsInstantBooking] = useState<boolean>(false);

  // Step 2: Route Points
  const [origin, setOriginState] = useState<GeoAddress | null>(null);
  const [destination, setDestinationState] = useState<GeoAddress | null>(null);
  const routeVersion = useRef(0);

  // Step 3: Pricing & Route Computation
  const [selectedRate, setCostPerKm] = useState<number>();
  const [isRouteCurrent, setRouteCurrent] = useState(false);
  const [routeBusy, setRouteBusy] = useState(false);
  const [routeData, setRouteData] = useState<PublishRouteData | null>(null);
  const invalidateRoute = useCallback(() => {
    routeVersion.current += 1;
    setRouteCurrent(false);
  }, []);
  const waypointDraft = usePublishWaypoints(invalidateRoute);
  const { waypoints } = waypointDraft;
  const [noRestPolicy, setNoRestPolicy] =
    useState<import('@/lib/booking-point-policy').NoRestPolicy>('ALONG_ROUTE_V1');
  const bookingPointPolicy: import('@/lib/booking-point-policy').BookingPointPolicy =
    waypoints.length ? 'PUBLISHED_STOPS_V1' : noRestPolicy;
  useEffect(
    () => () => {
      routeVersion.current += 1;
    },
    [],
  );
  const setOrigin = useCallback(
    (value: GeoAddress | null) => {
      invalidateRoute();
      invalidateBaseline();
      setRouteData(null);
      setCurrentStep(2);
      setOriginState(value);
    },
    [invalidateRoute, invalidateBaseline],
  );
  const setDestination = useCallback(
    (value: GeoAddress | null) => {
      invalidateRoute();
      invalidateBaseline();
      setRouteData(null);
      setCurrentStep(2);
      setDestinationState(value);
    },
    [invalidateRoute, invalidateBaseline],
  );

  // Step 4: Schedule & Notes
  const [departureDate, setDepartureDate] = useState<Date>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1); // Ngày mai
    return d;
  });
  const [departureTimeStr, setDepartureTimeStr] = useState<string>('07:30');
  const [driverNotes, setDriverNotes] = useState<string>('');
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [submissionSuccess, setSubmissionSuccess] = useState<boolean>(false);
  const [publishedTripId, setPublishedTripId] = useState<string | null>(null);

  const approvedVehicles = useMemo(() => {
    return vehicles.filter((v) => v.verificationStatus === 'APPROVED' && v.isActive);
  }, [vehicles]);

  const selectedVehicle = useMemo(() => {
    const vehicle = approvedVehicles.find((v) => v.id === selectedVehicleId);
    return vehicle ?? (editingRecurringTemplate ? undefined : approvedVehicles[0]);
  }, [approvedVehicles, editingRecurringTemplate, selectedVehicleId]);

  const luggageAllowed =
    selectedVehicle?.vehicleType === 'MOTORBIKE'
      ? requestedLuggage === 'NO_LUGGAGE'
        ? 'NO_LUGGAGE'
        : 'SMALL'
      : requestedLuggage;
  const seatsOffered = Math.min(
    requestedSeats,
    Math.max(1, (selectedVehicle?.seatCapacity ?? 4) - 1),
  );

  const settingsQuery = useQuery<AppSettingsResult>(APP_SETTINGS_QUERY, {
    fetchPolicy: 'cache-and-network',
  });
  const settings = settingsQuery.data?.appSettings;
  const settingsReady = Boolean(settings && !settingsQuery.error);
  const costPerKm =
    selectedRate ??
    (!editingTrip && !editingRecurringTemplate && settingsReady
      ? (settings?.minCostPerKm ?? Number.NaN)
      : Number.NaN);
  const departureIso = combineVietnamDateTime(departureDate, departureTimeStr);
  const [calendarNow] = useState(Date.now);
  const publicationDeparture = () =>
    recurring
      ? (recurringCalendar(
          recurringWeekdays,
          departureTimeStr,
          Date.now(),
          settings?.minDepartureLeadMinutes ?? 0,
        ).dates[0]?.departureIso ?? null)
      : departureIso;

  const maxStopWaitMinutes = settings?.maxStopWaitMinutes ?? 30;
  const schedule = useMemo(
    () =>
      computePublishSchedule(
        departureIso ?? '',
        routeData?.legs.map((leg) => leg.durationSeconds) ?? [],
        waypoints.map((p) => p.departureIso),
        maxStopWaitMinutes,
      ),
    [departureIso, routeData, waypoints, maxStopWaitMinutes],
  );
  const scheduleVariables = {
    vehicleId: selectedVehicle?.id ?? '',
    departureTime: departureIso ?? '',
    arrivalTime: schedule.estimatedArrivalIso ?? '',
  };
  const scheduleCheck = useQuery<{ tripScheduleConflict: string | null }>(
    gql`
      query TripScheduleConflict(
        $vehicleId: ID!
        $departureTime: DateTime!
        $arrivalTime: DateTime!
      ) {
        tripScheduleConflict(
          vehicleId: $vehicleId
          departureTime: $departureTime
          arrivalTime: $arrivalTime
        )
      }
    `,
    {
      variables: scheduleVariables,
      skip:
        recurring ||
        editingTrip ||
        !schedule.isValid ||
        !scheduleVariables.vehicleId ||
        !scheduleVariables.arrivalTime,
      fetchPolicy: 'network-only',
    },
  );
  const scheduleConflict =
    !recurring && !editingTrip && schedule.isValid && !scheduleCheck.loading
      ? (scheduleCheck.data?.tripScheduleConflict ?? null)
      : null;
  const settingsError = settingsQuery.error
    ? 'Không thể tải cấu hình hệ thống. Vui lòng thử lại.'
    : null;

  // Route preview query
  const [previewRoute, { loading: previewLoading }] = useLazyQuery<PreviewRouteData>(
    PREVIEW_TRIP_ROUTE_QUERY,
    {
      fetchPolicy: 'network-only',
    },
  );

  // Create trip mutation
  const [createTripMutation, { loading: creatingTrip }] = useMutation<{
    createTrip: { id: string };
  }>(CREATE_TRIP_MUTATION);

  const isSubmitting =
    creatingTrip ||
    savingTemplate ||
    changeFlow.loading ||
    editQuery.loading ||
    templateQuery.loading;
  const restoreWaypoints = waypointDraft.restoreWaypoints;
  useEffect(() => {
    if (!params.recurringTemplateId) return;
    let active = true;
    void loadTemplateDraft({ variables: { templateId: params.recurringTemplateId } })
      .then((response) => {
        if (!active) return;
        const draft = response.data?.recurringTripTemplateDraft;
        if (!draft || seededTemplate.current === draft.template.id) return;
        seededTemplate.current = draft.template.id;
        const { trip, template } = draft;
        const address = (point: typeof trip.origin): GeoAddress => ({
          label: point.stopAddress,
          latitude: point.latitude,
          longitude: point.longitude,
        });
        setOrigin(address(trip.origin));
        setDestination(address(trip.destination));
        setSelectedVehicleId(trip.vehicleId);
        setSeatsOffered(trip.totalSeatsOffered);
        setLuggageAllowed(trip.luggageAllowed ?? 'MEDIUM');
        setIsInstantBooking(trip.isInstantBooking);
        setNoRestPolicy(
          trip.bookingPointPolicy === 'ENDPOINTS_ONLY_V1' ? 'ENDPOINTS_ONLY_V1' : 'ALONG_ROUTE_V1',
        );
        setCostPerKm(trip.costPerKm);
        setDriverNotes(trip.driverNotes ?? '');
        setRecurringWeekdays(template.weekdays);
        setDepartureTimeStr(template.localTime);
        const localDate = new Date(Date.parse(trip.departureTime) + 7 * 3600000)
          .toISOString()
          .slice(0, 10);
        setDepartureDate(new Date(`${localDate}T12:00:00+07:00`));
        restoreWaypoints(
          trip.waypoints.map((stop, index) => ({
            id: `template-${index}`,
            location: address(stop),
            departureIso: stop.plannedDepartureTime ?? undefined,
          })),
        );
        setPreparedRecurring({ key: '', template });
        templateSaveRequest.current = null;
        setTemplateSaveUncertain(false);
        setCurrentStep(1);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [params.recurringTemplateId, loadTemplateDraft, restoreWaypoints, setOrigin, setDestination]);
  useEffect(() => {
    if (!params.editTripId) return;
    let active = true;
    void loadEditTrip({ variables: { id: params.editTripId } })
      .then((response) => {
        if (!active) return;
        const trip = response.data?.tripDetail;
        if (!trip || seededTrip.current === trip.id || !trip.vehicle || !trip.pricing) return;
        seededTrip.current = trip.id;
        const stops = [...trip.stops].sort((a, b) => a.sequenceOrder - b.sequenceOrder);
        const address = (stop: TripDetail['stops'][number]): GeoAddress => ({
          label: stop.stopAddress,
          latitude: stop.latitude,
          longitude: stop.longitude,
        });
        if (stops.length < 2) return;
        setOrigin(address(stops[0]));
        setDestination(address(stops[stops.length - 1]));
        setSelectedVehicleId(trip.vehicle.id);
        setSeatsOffered(trip.totalSeatsOffered);
        setLuggageAllowed(trip.luggageAllowed as typeof requestedLuggage);
        setIsInstantBooking(trip.isInstantBooking);
        setNoRestPolicy(
          trip.bookingPointPolicy === 'ENDPOINTS_ONLY_V1' ? 'ENDPOINTS_ONLY_V1' : 'ALONG_ROUTE_V1',
        );
        setCostPerKm(trip.pricing.baseCostPerKm);
        setDriverNotes(trip.driverNotes ?? '');
        const local = new Date(Date.parse(trip.departureTime) + 7 * 3600000).toISOString();
        setDepartureDate(new Date(`${local.slice(0, 10)}T12:00:00+07:00`));
        setDepartureTimeStr(local.slice(11, 16));
        restoreWaypoints(
          stops.slice(1, -1).map((stop) => ({
            id: `saved-${stop.id}`,
            location: address(stop),
            departureIso: stop.plannedDepartureTime,
          })),
        );
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [params.editTripId, loadEditTrip, restoreWaypoints, setOrigin, setDestination]);
  const departureRef = useRef(departureIso);
  useLayoutEffect(() => {
    departureRef.current = departureIso;
  }, [departureIso]);
  const waypointKey = waypoints
    .map((p) => `${p.id}:${p.location.latitude},${p.location.longitude}`)
    .join('|');
  const baselineId = baseline.baseline?.baselineRouteId;
  const canAddWaypoints = Boolean(
    baseline.isConfirmed &&
    !baseline.busy &&
    settingsReady &&
    !submissionSuccess &&
    !isSubmitting &&
    (!editingTrip || waypoints.length > 0),
  );
  const validateWaypoint = (location: GeoAddress): boolean => {
    if (submitInFlight.current || !canAddWaypoints || !baseline.baseline) {
      setSubmissionError('Vui lòng xác nhận tuyến trước khi thêm điểm dừng.');
      return false;
    }
    if (baseline.baseline.maxWaypointDistanceMeters === 0) {
      setSubmissionError(null);
      return true;
    }
    try {
      const { distanceMeters } = nearestRoutePoint(location, baseline.baseline.route.points);
      if (!isPointInAllowedArea(location, parseAllowedArea(baseline.baseline.allowedAreaGeoJson))) {
        setSubmissionError(
          `Điểm dừng cách tuyến khoảng ${Math.ceil(distanceMeters)} m, tối đa ${baseline.baseline.maxWaypointDistanceMeters} m. Vui lòng chọn lại.`,
        );
        return false;
      }
      setSubmissionError(null);
      return true;
    } catch {
      setSubmissionError('Không thể kiểm tra vị trí điểm dừng. Vui lòng xác nhận lại tuyến.');
      return false;
    }
  };
  const addWaypoint = (location: GeoAddress) => {
    if (!validateWaypoint(location)) return false;
    const index =
      isRouteCurrent && waypoints.length > 0 && routeData?.legs.length === waypoints.length + 1
        ? waypointInsertionIndex(location, routeData.legs)
        : waypoints.length;
    waypointDraft.addWaypoint(location, index);
    return true;
  };
  const updateWaypoint = (id: string, location: GeoAddress) => {
    if (!validateWaypoint(location)) return false;
    waypointDraft.updateWaypoint(id, location);
    return true;
  };

  // Bước 2 chỉ chuẩn bị tuyến gốc; tài xế phải nhìn thấy và xác nhận trước khi thêm điểm.
  const computeAndGoToStep3 = async () => {
    const validationDeparture = publicationDeparture();
    if (!origin || !destination || !settingsReady || !validationDeparture) {
      setSubmissionError('Vui lòng chọn A/B, giờ khởi hành và tải cấu hình.');
      return;
    }
    if (
      Date.parse(validationDeparture) <
      Date.now() + (settings?.minDepartureLeadMinutes ?? 15) * 60000
    ) {
      setSubmissionError(
        `Thời gian khởi hành phải sau thời điểm hiện tại ít nhất ${settings?.minDepartureLeadMinutes ?? 15} phút.`,
      );
      return;
    }
    if (!isWithinTripHorizon(validationDeparture)) {
      setSubmissionError('Chỉ được đăng chuyến từ hôm nay đến hết 7 ngày tiếp theo.');
      return;
    }
    setSubmissionError(null);
    const value = await baseline.prepare(
      { latitude: origin.latitude, longitude: origin.longitude },
      { latitude: destination.latitude, longitude: destination.longitude },
    );
    if (value) {
      setRouteData({
        ...value.route,
        maxStopWaitMinutes,
        legs: [{ ...value.route, sequenceOrder: 0 }],
      });
      setRouteCurrent(waypoints.length === 0);
      setCurrentStep(3);
    }
  };
  const confirmBaselineAndGoToStep3 = async () => {
    const validationDeparture = publicationDeparture();
    if (validationDeparture && !isWithinTripHorizon(validationDeparture)) {
      setSubmissionError('Chỉ được đăng chuyến từ hôm nay đến hết 7 ngày tiếp theo.');
      return;
    }
    if (
      !settingsReady ||
      !validationDeparture ||
      Date.parse(validationDeparture) <
        Date.now() + (settings?.minDepartureLeadMinutes ?? 15) * 60000
    ) {
      setSubmissionError(
        'Vui lòng chọn giờ khởi hành sau thời điểm hiện tại ít nhất theo cấu hình hệ thống.',
      );
      return;
    }
    const value = await baseline.confirm();
    if (value) {
      setSubmissionError(null);
      setCurrentStep(3);
    }
  };
  const recomputeRoute = useCallback(async () => {
    if (!baseline.isConfirmed || !baselineId || !origin || !destination || !departureRef.current)
      return;
    const version = ++routeVersion.current;
    setRouteCurrent(false);
    setRouteBusy(true);
    try {
      if (!waypoints.length && baseline.baseline) {
        const r = baseline.baseline.route;
        setRouteData({ ...r, maxStopWaitMinutes, legs: [{ ...r, sequenceOrder: 0 }] });
        setRouteCurrent(true);
        return;
      }
      const res = await previewRoute({
        variables: {
          input: {
            baselineRouteId: baselineId,
            origin: { latitude: origin.latitude, longitude: origin.longitude },
            destination: { latitude: destination.latitude, longitude: destination.longitude },
            waypoints: waypoints.map((p) => ({
              latitude: p.location.latitude,
              longitude: p.location.longitude,
            })),
            departureTime: departureRef.current,
          },
        },
      });
      if (version !== routeVersion.current) return;
      const preview = res.data?.previewTripRoute;
      if (
        !preview ||
        preview.legs.length !== waypoints.length + 1 ||
        !(preview.points?.length >= 2) ||
        preview.legs.some((leg) => !(leg.points?.length >= 2))
      )
        throw new Error();
      if (!Number.isFinite(preview.distanceMeters)) throw new Error();
      setRouteData(preview);
      setRouteCurrent(true);
      setSubmissionError(null);
    } catch (error) {
      if (version === routeVersion.current) {
        const result = tripRouteError(error);
        setSubmissionError(result.message);
        if (result.baselineInvalid) {
          invalidateBaseline();
          setRouteCurrent(false);
          setCurrentStep(2);
        }
      }
    } finally {
      if (version === routeVersion.current) setRouteBusy(false);
    }
    // Giờ rời/giá/panel không làm đổi geometry. Signature chỉ chứa thứ tự và tọa độ.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    baseline.isConfirmed,
    baselineId,
    origin,
    destination,
    waypointKey,
    previewRoute,
    invalidateBaseline,
  ]);
  useEffect(() => {
    let active = true;
    if (baseline.isConfirmed)
      void Promise.resolve().then(() => {
        if (active) void recomputeRoute();
      });
    return () => {
      active = false;
    };
  }, [baseline.isConfirmed, recomputeRoute]);

  const submitInFlight = useRef(false);
  const setRecurring = (value: boolean) => {
    if (
      editingTrip ||
      editingRecurringTemplate ||
      isSubmitting ||
      submitInFlight.current ||
      templateSaveUncertain
    )
      return;
    setSubmissionError(null);
    router.setParams({ recurring: value ? '1' : '0' });
  };

  // Submit trip
  const recurringDraftKey = JSON.stringify([
    recurring
      ? recurringCalendar(
          recurringWeekdays,
          departureTimeStr,
          calendarNow,
          settings?.minDepartureLeadMinutes ?? 0,
        ).dates[0]?.departureIso
      : departureIso,
    settings?.minDepartureLeadMinutes,
    selectedVehicle?.id,
    departureIso,
    recurringWeekdays,
    origin,
    destination,
    waypoints,
    bookingPointPolicy,
    baselineId,
    costPerKm,
    seatsOffered,
    luggageAllowed,
    isInstantBooking,
    driverNotes.trim(),
    settingsReady,
    isRouteCurrent,
    schedule.isValid,
  ]);
  const persistTemplateRequest = async (
    request: NonNullable<typeof templateSaveRequest.current>,
  ) => {
    const response = await saveTemplate({ variables: request.variables });
    if (!response.data) throw new Error('Không lưu được lịch.');
    request.uncertain = false;
    setTemplateSaveUncertain(false);
    setPreparedRecurring({ key: request.key, template: response.data.saveRecurringTripTemplate });
  };
  const handleSubmissionFailure = (error: unknown) => {
    const result = publishTripError(error);
    if (isDefinitiveTripRejection(error)) {
      if (templateSaveRequest.current) templateSaveRequest.current.uncertain = false;
      setTemplateSaveUncertain(false);
    }
    setSubmissionError(result.message);
    if (isPublicationWalletError(error)) showWalletBlock(result.message);
    if (result.baselineInvalid) {
      invalidateRoute();
      invalidateBaseline();
      setRouteData(null);
      setCurrentStep(2);
    }
    void refreshEligibility?.().catch(() => {});
    void settingsQuery.refetch().catch(() => {});
  };
  const handleSubmitTrip = async () => {
    if (scheduleCheck.loading || scheduleConflict) return;
    if (submitInFlight.current) return;
    setSubmissionError(null);
    const retry = templateSaveRequest.current;
    if (recurring && retry?.uncertain) {
      submitInFlight.current = true;
      try {
        await persistTemplateRequest(retry);
      } catch (error) {
        handleSubmissionFailure(error);
      } finally {
        submitInFlight.current = false;
      }
      return;
    }
    if (editingRecurringTemplate && seededTemplate.current !== params.recurringTemplateId) {
      setSubmissionError('Chưa tải được mẫu cần sửa. Vui lòng quay lại và thử lại.');
      return;
    }
    const validationDeparture = publicationDeparture();

    const vehicleToUse = selectedVehicle;
    if (!vehicleToUse) {
      setSubmissionError('Vui lòng chọn một phương tiện đã được phê duyệt.');
      return;
    }

    if (!origin || !destination) {
      setSubmissionError('Thiếu thông tin điểm đón hoặc điểm trả.');
      return;
    }

    if (!settingsReady || !settings) {
      setSubmissionError('Không thể tải cấu hình hệ thống. Vui lòng thử lại.');
      return;
    }
    if (
      !validationDeparture ||
      Date.parse(validationDeparture) < Date.now() + settings.minDepartureLeadMinutes * 60000
    ) {
      setSubmissionError(
        `Thời gian khởi hành phải sau thời điểm hiện tại ít nhất ${settings.minDepartureLeadMinutes} phút.`,
      );
      return;
    }
    if (!isWithinTripHorizon(validationDeparture)) {
      setSubmissionError('Chỉ được đăng chuyến từ hôm nay đến hết 7 ngày tiếp theo.');
      return;
    }
    if (
      !baseline.isConfirmed ||
      baseline.busy ||
      !isRouteCurrent ||
      !routeData ||
      !schedule.isValid
    ) {
      setSubmissionError('Vui lòng kiểm tra lại lộ trình và giờ rời các điểm dừng.');
      return;
    }
    if (
      !Number.isFinite(costPerKm) ||
      costPerKm < settings.minCostPerKm ||
      costPerKm > settings.maxCostPerKm
    ) {
      setSubmissionError(
        `Đơn giá phải nằm trong khoảng ${settings.minCostPerKm} đến ${settings.maxCostPerKm} đồng/km.`,
      );
      return;
    }

    submitInFlight.current = true;
    try {
      const input = {
        baselineRouteId: baselineId,
        vehicleId: vehicleToUse.id,
        departureTime: validationDeparture,
        totalSeatsOffered: seatsOffered,
        luggageAllowed: luggageAllowed,
        isInstantBooking,
        ...(!editingTrip ? { bookingPointPolicy } : {}),
        driverNotes: driverNotes.trim() || undefined,
        origin: {
          stopName: origin.label.split(',')[0],
          stopAddress: origin.label,
          latitude: origin.latitude,
          longitude: origin.longitude,
        },
        destination: {
          stopName: destination.label.split(',')[0],
          stopAddress: destination.label,
          latitude: destination.latitude,
          longitude: destination.longitude,
        },
        waypoints: waypoints.map((p) => ({
          ...(!editingTrip && bookingPointPolicy === 'PUBLISHED_STOPS_V1'
            ? {
                allowsPickup: true,
                allowsDropoff: true,
              }
            : {}),
          stopName: p.location.label.split(',')[0],
          stopAddress: p.location.label,
          latitude: p.location.latitude,
          longitude: p.location.longitude,
          ...(p.departureIso !== undefined
            ? {
                plannedDepartureTime: recurring
                  ? new Date(
                      Date.parse(p.departureIso) +
                        Date.parse(validationDeparture) -
                        Date.parse(departureIso!),
                    ).toISOString()
                  : p.departureIso,
              }
            : {}),
        })),
        costPerKm,
      };
      if (editingTrip) {
        if (editWindow.blocked) {
          setSubmissionError(editWindow.message);
          return;
        }
        const trip = editQuery.data?.tripDetail;
        if (!trip || !params.editTripId) {
          setSubmissionError('Không tải được chuyến cần sửa.');
          return;
        }
        await changeFlow.requestPreview({
          tripId: params.editTripId,
          expectedRevision: trip.revision,
          departureTime: validationDeparture,
          route: input,
        });
        return;
      }
      if (recurring) {
        if (!recurringWeekdays.length) {
          setSubmissionError('Vui lòng chọn ít nhất một ngày lặp lại.');
          return;
        }
        const request = {
          key: recurringDraftKey,
          uncertain: true,
          variables: {
            input: { clientRequestId: randomUUID(), weekdays: recurringWeekdays, trip: input },
            ...(preparedRecurring
              ? {
                  id: preparedRecurring.template.id,
                  expectedVersion: preparedRecurring.template.version,
                }
              : {}),
          },
        };
        templateSaveRequest.current = request;
        setTemplateSaveUncertain(true);
        await persistTemplateRequest(request);
        return;
      }
      const { data } = await createTripMutation({ variables: { input } });

      setPublishedTripId(data?.createTrip.id ?? null);
      setSubmissionSuccess(true);
    } catch (error) {
      handleSubmissionFailure(error);
    } finally {
      submitInFlight.current = false;
    }
  };

  const prepareRecurringRef = useRef(handleSubmitTrip);
  useLayoutEffect(() => {
    prepareRecurringRef.current = async () => {
      // A delayed preparation must never become a single-trip publish after a mode change.
      if (recurring && currentStep === 5) await handleSubmitTrip();
    };
  });
  useEffect(() => {
    if (
      !recurring ||
      currentStep !== 5 ||
      submissionSuccess ||
      preparedRecurring?.key === recurringDraftKey ||
      !settingsReady ||
      !baseline.isConfirmed ||
      !isRouteCurrent ||
      !schedule.isValid
    )
      return;
    const timer = setTimeout(() => {
      void prepareRecurringRef.current();
    }, 350);
    return () => clearTimeout(timer);
  }, [
    recurring,
    currentStep,
    submissionSuccess,
    preparedRecurring?.key,
    recurringDraftKey,
    settingsReady,
    baseline.isConfirmed,
    isRouteCurrent,
    schedule.isValid,
  ]);

  const clearDraft = () => {
    setSubmissionSuccess(false);
    setPublishedTripId(null);
    setPreparedRecurring(null);
    templateSaveRequest.current = null;
    setTemplateSaveUncertain(false);
    seededTemplate.current = null;
    if (editingRecurringTemplate) router.setParams({ recurringTemplateId: undefined });
    setSubmissionError(null);
    setOrigin(null);
    setDestination(null);
    setCostPerKm(undefined);
    setNoRestPolicy('ALONG_ROUTE_V1');
    waypointDraft.resetWaypoints();
    setCurrentStep(1);
  };

  return {
    editTripId: params.editTripId,
    editingTrip,
    editingRecurringTemplate,
    templateSaveUncertain,
    editWindow,
    changeFlow,
    recurring,
    recurringTemplate:
      preparedRecurring?.key === recurringDraftKey ? preparedRecurring.template : null,
    setRecurring,
    recurringWeekdays,
    setRecurringWeekdays,
    currentStep,
    setCurrentStep,
    // Step 1
    selectedVehicleId: selectedVehicle?.id ?? selectedVehicleId,
    setSelectedVehicleId: editingTrip ? () => {} : setSelectedVehicleId,
    selectedVehicle,
    approvedVehicles,
    loadingVehicles,
    seatsOffered: seatsOffered,
    setSeatsOffered: editingTrip ? () => {} : setSeatsOffered,
    luggageAllowed: luggageAllowed,
    setLuggageAllowed,
    isInstantBooking,
    bookingPointPolicy,
    setNoRestPolicy: (next: typeof noRestPolicy) => {
      if (
        editingTrip ||
        waypoints.length ||
        submitInFlight.current ||
        templateSaveUncertain ||
        submissionSuccess
      )
        return;
      setSubmissionError(null);
      setNoRestPolicy(next);
    },
    setIsInstantBooking: editingTrip ? () => {} : setIsInstantBooking,
    // Step 2
    waypoints,
    removeWaypoint: (id: string) => {
      if (!submitInFlight.current && !submissionSuccess && (!editingTrip || waypoints.length > 1))
        waypointDraft.removeWaypoint(id);
    },
    moveWaypoint: (id: string, delta: -1 | 1) => {
      if (!submitInFlight.current && !submissionSuccess) waypointDraft.moveWaypoint(id, delta);
    },
    setWaypointDeparture: (id: string, iso: string | undefined) => {
      if (!submitInFlight.current && !submissionSuccess)
        waypointDraft.setWaypointDeparture(id, iso);
    },
    addWaypoint,
    updateWaypoint,
    baseline,
    canAddWaypoints,
    isRouteCurrent,
    recomputeRoute,
    confirmBaselineAndGoToStep3,
    settings,
    settingsReady,
    settingsError,
    refreshSettings: settingsQuery.refetch,
    maxStopWaitMinutes,
    schedule,
    scheduleConflict,
    checkingSchedule: scheduleCheck.loading,
    departureIso,
    origin,
    setOrigin,
    destination,
    setDestination,
    computeAndGoToStep3,
    previewLoading: previewLoading || routeBusy || baseline.busy,
    // Step 3
    costPerKm,
    setCostPerKm: editingTrip ? () => {} : setCostPerKm,
    routeData,
    // Step 4
    departureDate,
    setDepartureDate,
    departureTimeStr,
    setDepartureTimeStr,
    driverNotes,
    setDriverNotes,
    handleSubmitTrip,
    isSubmitting,
    submissionError:
      submissionError ||
      changeFlow.error ||
      (editQuery.error ? 'Không tải được chuyến cần sửa.' : null) ||
      (templateQuery.error ? 'Không tải được mẫu cần sửa. Vui lòng quay lại và thử lại.' : null) ||
      baseline.error,
    submissionSuccess,
    publishedTripId,
    /** Clears the draft and stays on the publish tab (e.g. "Đăng thêm chuyến khác"). */
    clearDraft,
    resetWizard: () => {
      clearDraft();
      router.push('/(tabs)/');
    },
  };
}
