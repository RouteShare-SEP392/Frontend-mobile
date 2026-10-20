import { Alert } from 'react-native';
import { tripRouteError } from '@/lib/publish-trip-errors';
import { usePublishBaseline } from './use-publish-baseline';
import { nearestRoutePoint, parseAllowedArea, isPointInAllowedArea } from '@/lib/route-proximity';
import { useState, useMemo, useCallback, useRef, useEffect, useLayoutEffect } from 'react';
import { useMutation, useLazyQuery, useQuery } from '@apollo/client/react';
import { useRouter } from 'expo-router';
import { type VehicleItem } from '@/graphql/queries/driver.queries';
import { PREVIEW_TRIP_ROUTE_QUERY } from '@/graphql/queries/routing.queries';
import { APP_SETTINGS_QUERY, type AppSettingsResult } from '@/graphql/queries/settings.queries';
import { usePublishWaypoints } from './use-publish-waypoints';
import { combineVietnamDateTime, computePublishSchedule } from '@/lib/publish-trip-schedule';
import { isWithinTripHorizon } from '@/lib/trip-calendar';
import type { PublishRouteData } from '@/types/publish-trip';
import { CREATE_TRIP_MUTATION } from '@/graphql/mutations/trip.mutations';
import { MY_PUBLISHED_TRIPS_QUERY } from '@/graphql/queries/trip.queries';
import type { GeoAddress } from '@/types/trip';

export type PublishWizardStep = 1 | 2 | 3 | 4 | 5;

interface PreviewRouteData {
  previewTripRoute: PublishRouteData;
}

export function usePublishTrip(vehicles: VehicleItem[], loadingVehicles: boolean) {
  const router = useRouter();
  const baseline = usePublishBaseline();
  const invalidateBaseline = baseline.invalidate;
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [submissionSuccess, setSubmissionSuccess] = useState<boolean>(false);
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
  const [costPerKm, setCostPerKm] = useState<number>(1200); // 1.200đ / km mặc định
  const [isRouteCurrent, setRouteCurrent] = useState(false);
  const [routeBusy, setRouteBusy] = useState(false);
  const [routeData, setRouteData] = useState<PublishRouteData | null>(null);
  const invalidateRoute = useCallback(() => {
    routeVersion.current += 1;
    setRouteCurrent(false);
  }, []);
  const waypointDraft = usePublishWaypoints(invalidateRoute);
  const { waypoints } = waypointDraft;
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
    [invalidateRoute, invalidateBaseline, setCurrentStep],
  );
  const setDestination = useCallback(
    (value: GeoAddress | null) => {
      invalidateRoute();
      invalidateBaseline();
      setRouteData(null);
      setCurrentStep(2);
      setDestinationState(value);
    },
    [invalidateRoute, invalidateBaseline, setCurrentStep],
  );

  // Step 4: Schedule & Notes
  const [departureDate, setDepartureDate] = useState<Date>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1); // Ngày mai
    return d;
  });
  const [departureTimeStr, setDepartureTimeStr] = useState<string>('07:30');
  const [driverNotes, setDriverNotes] = useState<string>('');

  const approvedVehicles = useMemo(() => {
    return vehicles.filter((v) => v.verificationStatus === 'APPROVED' && v.isActive);
  }, [vehicles]);

  const selectedVehicle = useMemo(() => {
    return approvedVehicles.find((v) => v.id === selectedVehicleId) ?? approvedVehicles[0];
  }, [approvedVehicles, selectedVehicleId]);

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
  const departureIso = combineVietnamDateTime(departureDate, departureTimeStr);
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
  const [createTripMutation, { loading: isSubmitting }] = useMutation(CREATE_TRIP_MUTATION);

  const departureRef = useRef(departureIso);
  useLayoutEffect(() => {
    departureRef.current = departureIso;
  }, [departureIso]);
  const waypointKey = waypoints
    .map((p) => `${p.id}:${p.location.latitude},${p.location.longitude}`)
    .join('|');
  const baselineId = baseline.baseline?.baselineRouteId;
  const canAddWaypoints = Boolean(
    baseline.isConfirmed && !baseline.busy && settingsReady && !submissionSuccess && !isSubmitting,
  );
  const validateWaypoint = (location: GeoAddress): boolean => {
    if (submitInFlight.current || !canAddWaypoints || !baseline.baseline) {
      setSubmissionError('Vui lòng xác nhận tuyến trước khi thêm điểm nghỉ.');
      return false;
    }
    try {
      const { distanceMeters } = nearestRoutePoint(location, baseline.baseline.route.points);
      if (!isPointInAllowedArea(location, parseAllowedArea(baseline.baseline.allowedAreaGeoJson))) {
        setSubmissionError(
          `Điểm nghỉ cách tuyến khoảng ${Math.ceil(distanceMeters)} m, tối đa ${baseline.baseline.maxWaypointDistanceMeters} m. Vui lòng chọn lại.`,
        );
        return false;
      }
      setSubmissionError(null);
      return true;
    } catch {
      setSubmissionError('Không thể kiểm tra vị trí điểm nghỉ. Vui lòng xác nhận lại tuyến.');
      return false;
    }
  };
  const addWaypoint = (location: GeoAddress) => {
    if (!validateWaypoint(location)) return false;
    waypointDraft.addWaypoint(location);
    return true;
  };
  const updateWaypoint = (id: string, location: GeoAddress) => {
    if (!validateWaypoint(location)) return false;
    waypointDraft.updateWaypoint(id, location);
    return true;
  };

  // Bước 2 chỉ chuẩn bị tuyến gốc; tài xế phải nhìn thấy và xác nhận trước khi thêm điểm.
  const computeAndGoToStep3 = async () => {
    if (!origin || !destination || !settingsReady || !departureIso) {
      setSubmissionError('Vui lòng chọn A/B, giờ khởi hành và tải cấu hình.');
      return;
    }
    if (Date.parse(departureIso) < Date.now() + (settings?.minDepartureLeadMinutes ?? 15) * 60000) {
      setSubmissionError(
        `Thời gian khởi hành phải sau thời điểm hiện tại ít nhất ${settings?.minDepartureLeadMinutes ?? 15} phút.`,
      );
      return;
    }
    if (!isWithinTripHorizon(departureIso)) {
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
    if (departureIso && !isWithinTripHorizon(departureIso)) {
      setSubmissionError('Chỉ được đăng chuyến từ hôm nay đến hết 7 ngày tiếp theo.');
      return;
    }
    if (
      !settingsReady ||
      !departureIso ||
      Date.parse(departureIso) < Date.now() + (settings?.minDepartureLeadMinutes ?? 15) * 60000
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
      if (res.data?.previewTripRoute?.legs.length !== waypoints.length + 1) throw new Error();
      setRouteData(res.data.previewTripRoute);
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

  const estimatedFareTotal = useMemo(() => {
    const km = routeData?.distanceKm ?? 20;
    return Math.round(km * costPerKm);
  }, [routeData, costPerKm]);

  const submitInFlight = useRef(false);
  const resetWizard = useCallback(() => {
    setCurrentStep(1);
    setSubmissionSuccess(false);
    setSubmissionError(null);
    setOrigin(null);
    setDestination(null);
    waypointDraft.resetWaypoints();
  }, [
    setCurrentStep,
    setOrigin,
    setDestination,
    waypointDraft,
    setSubmissionError,
    setSubmissionSuccess,
  ]);

  const handleSubmitTrip = async () => {
    if (submitInFlight.current || submissionSuccess) return;
    const vehicleToUse = selectedVehicle ?? approvedVehicles[0];
    if (!vehicleToUse) {
      setSubmissionError('Vui lòng chọn phương tiện đã được duyệt.');
      return;
    }
    if (!origin || !destination) {
      setSubmissionError('Vui lòng chọn điểm xuất phát và điểm đến.');
      return;
    }
    if (!settingsReady || !settings) {
      setSubmissionError('Không thể tải cấu hình hệ thống. Vui lòng thử lại.');
      return;
    }
    if (
      !departureIso ||
      Date.parse(departureIso) < Date.now() + settings.minDepartureLeadMinutes * 60000
    ) {
      setSubmissionError(
        `Thời gian khởi hành phải sau thời điểm hiện tại ít nhất ${settings.minDepartureLeadMinutes} phút.`,
      );
      return;
    }
    if (!isWithinTripHorizon(departureIso)) {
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
      const res = await createTripMutation({
        variables: {
          input: {
            baselineRouteId: baselineId,
            vehicleId: vehicleToUse.id,
            departureTime: departureIso,
            totalSeatsOffered: seatsOffered,
            luggageAllowed: luggageAllowed,
            isInstantBooking,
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
              stopName: p.location.label.split(',')[0],
              stopAddress: p.location.label,
              latitude: p.location.latitude,
              longitude: p.location.longitude,
              ...(p.departureIso !== undefined ? { plannedDepartureTime: p.departureIso } : {}),
            })),
            costPerKm,
          },
        },
        refetchQueries: [{ query: MY_PUBLISHED_TRIPS_QUERY }],
      });

      const newTripId = (res.data as any)?.createTrip?.id;
      setSubmissionSuccess(true);

      Alert.alert(
        'Đăng chuyến thành công! 🎉',
        'Lộ trình của bạn đã được xuất bản lên RouteShare. Hành khách có thể tìm thấy và gửi yêu cầu ghép xe.',
        [
          {
            text: 'Quản lý chuyến này',
            onPress: () => {
              resetWizard();
              if (newTripId) {
                router.push({
                  pathname: '/published-trip-detail',
                  params: { id: newTripId },
                });
              } else {
                router.push('/(tabs)/my-trips');
              }
            },
          },
          {
            text: 'Danh sách chuyến đi',
            style: 'cancel',
            onPress: () => {
              resetWizard();
              router.push('/(tabs)/my-trips');
            },
          },
        ],
        { cancelable: false },
      );
    } catch {
      invalidateRoute();
      invalidateBaseline();
      setRouteData(null);
      setCurrentStep(2);
      setSubmissionError(
        'Không thể đăng chuyến. Vui lòng kiểm tra lại lịch trình hoặc kết nối rồi thử lại.',
      );
      void settingsQuery.refetch().catch(() => {});
    } finally {
      submitInFlight.current = false;
    }
  };

  return {
    currentStep,
    setCurrentStep,
    // Step 1
    selectedVehicleId: selectedVehicle?.id ?? selectedVehicleId,
    setSelectedVehicleId,
    selectedVehicle,
    approvedVehicles,
    loadingVehicles,
    seatsOffered: seatsOffered,
    setSeatsOffered,
    luggageAllowed: luggageAllowed,
    setLuggageAllowed,
    isInstantBooking,
    setIsInstantBooking,
    // Step 2
    ...waypointDraft,
    removeWaypoint: (id: string) => {
      if (!submitInFlight.current && !submissionSuccess) waypointDraft.removeWaypoint(id);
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
    departureIso,
    origin,
    setOrigin,
    destination,
    setDestination,
    computeAndGoToStep3,
    previewLoading: previewLoading || routeBusy || baseline.busy,
    // Step 3
    costPerKm,
    setCostPerKm,
    routeData,
    estimatedFareTotal,
    // Step 4
    departureDate,
    setDepartureDate,
    departureTimeStr,
    setDepartureTimeStr,
    driverNotes,
    setDriverNotes,
    handleSubmitTrip,
    isSubmitting,
    submissionError: submissionError || baseline.error,
    submissionSuccess,
    resetWizard,
  };
}
