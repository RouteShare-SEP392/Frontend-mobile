import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { useMutation, useLazyQuery, useQuery } from '@apollo/client/react';
import { useRouter } from 'expo-router';
import { type VehicleItem } from '@/graphql/queries/driver.queries';
import { PREVIEW_TRIP_ROUTE_QUERY } from '@/graphql/queries/routing.queries';
import { APP_SETTINGS_QUERY, type AppSettingsResult } from '@/graphql/queries/settings.queries';
import { usePublishWaypoints } from './use-publish-waypoints';
import { combineVietnamDateTime, computePublishSchedule } from '@/lib/publish-trip-schedule';
import type { PublishRouteData } from '@/types/publish-trip';
import { CREATE_TRIP_MUTATION } from '@/graphql/mutations/trip.mutations';
import type { GeoAddress } from '@/types/trip';

export type PublishWizardStep = 1 | 2 | 3 | 4;

interface PreviewRouteData {
  previewTripRoute: PublishRouteData;
}

export function usePublishTrip(vehicles: VehicleItem[], loadingVehicles: boolean) {
  const router = useRouter();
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
  const [routeData, setRouteData] = useState<PublishRouteData | null>(null);
  const invalidateRoute = useCallback(() => {
    routeVersion.current += 1;
    setRouteData(null);
    setCurrentStep((step) => (step >= 3 ? 2 : step));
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
      setOriginState(value);
    },
    [invalidateRoute],
  );
  const setDestination = useCallback(
    (value: GeoAddress | null) => {
      invalidateRoute();
      setDestinationState(value);
    },
    [invalidateRoute],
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

  // Fetch route when moving to step 3
  const computeAndGoToStep3 = async () => {
    if (!origin || !destination) {
      setSubmissionError('Vui lòng chọn đầy đủ điểm xuất phát và điểm đến.');
      return;
    }

    if (!settingsReady || !departureIso) {
      setSubmissionError('Vui lòng tải cấu hình và chọn giờ khởi hành hợp lệ.');
      return;
    }
    setSubmissionError(null);
    // Endpoint hoặc thứ tự điểm nghỉ đổi sẽ tăng version. Kết quả cũ
    // về muộn không được ghi đè tuyến mới hoặc tự chuyển bước giao diện.
    const version = ++routeVersion.current;
    try {
      const res = await previewRoute({
        variables: {
          input: {
            origin: { latitude: origin.latitude, longitude: origin.longitude },
            destination: { latitude: destination.latitude, longitude: destination.longitude },
            waypoints: waypoints.map((p) => ({
              latitude: p.location.latitude,
              longitude: p.location.longitude,
            })),
            // Chỉ lấy dữ liệu di chuyển. Giờ rời đã chọn được kiểm tra cục bộ
            // theo ETA mới, không gửi giờ cũ khiến preview tuyến bị từ chối.
            departureTime: departureIso,
          },
        },
      });

      if (version !== routeVersion.current) return;
      if (res.data?.previewTripRoute?.legs.length === waypoints.length + 1) {
        setRouteData(res.data.previewTripRoute);
        setCurrentStep(3);
      } else {
        setSubmissionError('Không thể tính lộ trình. Vui lòng thử lại.');
      }
    } catch {
      if (version !== routeVersion.current) return;
      setSubmissionError(
        'Không thể tính toán lộ trình từ bản đồ. Vui lòng kiểm tra lại kết nối mạng hoặc thử lại.',
      );
    }
  };

  const estimatedFareTotal = useMemo(() => {
    const km = routeData?.distanceKm ?? 20;
    return Math.round(km * costPerKm);
  }, [routeData, costPerKm]);

  const submitInFlight = useRef(false);
  // Submit trip
  const handleSubmitTrip = async () => {
    if (submitInFlight.current) return;
    setSubmissionError(null);

    const vehicleToUse = selectedVehicle ?? approvedVehicles[0];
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
      !departureIso ||
      Date.parse(departureIso) < Date.now() + settings.minDepartureLeadMinutes * 60000
    ) {
      setSubmissionError(
        `Thời gian khởi hành phải sau thời điểm hiện tại ít nhất ${settings.minDepartureLeadMinutes} phút.`,
      );
      return;
    }
    if (!routeData || !schedule.isValid) {
      setSubmissionError('Vui lòng kiểm tra lại lộ trình và giờ rời các điểm dừng.');
      return;
    }
    if (costPerKm < settings.minCostPerKm || costPerKm > settings.maxCostPerKm) {
      setSubmissionError(
        `Đơn giá phải nằm trong khoảng ${settings.minCostPerKm} đến ${settings.maxCostPerKm} đồng/km.`,
      );
      return;
    }

    submitInFlight.current = true;
    try {
      await createTripMutation({
        variables: {
          input: {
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
      });

      setSubmissionSuccess(true);
    } catch {
      setSubmissionError(
        'Không thể đăng chuyến. Vui lòng kiểm tra lại lịch trình hoặc kết nối rồi thử lại.',
      );
      invalidateRoute();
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
    previewLoading,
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
    submissionError,
    submissionSuccess,
    resetWizard: () => {
      setCurrentStep(1);
      setSubmissionSuccess(false);
      setSubmissionError(null);
      setOrigin(null);
      setDestination(null);
      waypointDraft.resetWaypoints();
      router.push('/(tabs)/');
    },
  };
}
