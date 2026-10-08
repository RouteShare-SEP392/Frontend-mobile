import { useState, useMemo } from 'react';
import { useQuery, useMutation, useLazyQuery } from '@apollo/client/react';
import { useRouter } from 'expo-router';
import { GET_MY_VEHICLES, type VehicleItem } from '@/graphql/queries/driver.queries';
import { PREVIEW_ROUTE_QUERY } from '@/graphql/queries/maps.queries';
import { CREATE_TRIP_MUTATION } from '@/graphql/mutations/trip.mutations';
import type { GeoAddress } from '@/types/trip';

export type PublishWizardStep = 1 | 2 | 3 | 4;

interface PreviewRouteData {
  computeRoute: {
    distanceMeters: number;
    distanceKm: number;
    durationSeconds: number;
    durationMinutes: number;
    polyline: string;
  };
}

export function usePublishTrip() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<PublishWizardStep>(1);

  // Step 1: Vehicle & Seats
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('');
  const [seatsOffered, setSeatsOffered] = useState<number>(3);
  const [luggageAllowed, setLuggageAllowed] = useState<'SMALL' | 'MEDIUM' | 'LARGE'>('MEDIUM');
  const [isInstantBooking, setIsInstantBooking] = useState<boolean>(false);

  // Step 2: Route Points
  const [origin, setOrigin] = useState<GeoAddress | null>(null);
  const [destination, setDestination] = useState<GeoAddress | null>(null);

  // Step 3: Pricing & Route Computation
  const [costPerKm, setCostPerKm] = useState<number>(1200); // 1.200đ / km mặc định
  const [routeData, setRouteData] = useState<{
    distanceKm: number;
    durationMinutes: number;
    polyline: string;
  } | null>(null);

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

  // Query vehicles
  const { data: vehiclesData, loading: loadingVehicles } = useQuery<{ myVehicles: VehicleItem[] }>(
    GET_MY_VEHICLES,
    { fetchPolicy: 'cache-and-network' },
  );

  const approvedVehicles = useMemo(() => {
    return (vehiclesData?.myVehicles ?? []).filter(
      (v) => v.verificationStatus === 'APPROVED' && v.isActive,
    );
  }, [vehiclesData]);

  const isLoadingVehicles = loadingVehicles && !vehiclesData;

  const selectedVehicle = useMemo(() => {
    return approvedVehicles.find((v) => v.id === selectedVehicleId) ?? approvedVehicles[0];
  }, [approvedVehicles, selectedVehicleId]);

  const handleSelectVehicleId = (id: string) => {
    setSelectedVehicleId(id);
    const target = approvedVehicles.find((v) => v.id === id);
    if (target) {
      const maxSeats = Math.max(1, target.seatCapacity - 1);
      setSeatsOffered((prev) => Math.min(prev, maxSeats));
      if (target.vehicleType === 'MOTORBIKE') {
        setLuggageAllowed('SMALL');
      }
    }
  };

  const effectiveSeatsOffered = useMemo(() => {
    if (!selectedVehicle) return seatsOffered;
    const maxSeats = Math.max(1, selectedVehicle.seatCapacity - 1);
    return Math.min(seatsOffered, maxSeats);
  }, [selectedVehicle, seatsOffered]);

  const effectiveLuggageAllowed =
    selectedVehicle?.vehicleType === 'MOTORBIKE' ? 'SMALL' : luggageAllowed;

  // Route preview query
  const [previewRoute, { loading: previewLoading }] = useLazyQuery<PreviewRouteData>(
    PREVIEW_ROUTE_QUERY,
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

    setSubmissionError(null);
    try {
      const res = await previewRoute({
        variables: {
          origin: { latitude: origin.latitude, longitude: origin.longitude },
          destination: { latitude: destination.latitude, longitude: destination.longitude },
        },
      });

      if (res.data?.computeRoute) {
        setRouteData({
          distanceKm: res.data.computeRoute.distanceKm,
          durationMinutes: res.data.computeRoute.durationMinutes,
          polyline: res.data.computeRoute.polyline,
        });
        setCurrentStep(3);
      }
    } catch {
      setSubmissionError(
        'Không thể tính toán lộ trình từ bản đồ. Vui lòng kiểm tra lại kết nối mạng hoặc thử lại.',
      );
    }
  };

  const estimatedFareTotal = useMemo(() => {
    const km = routeData?.distanceKm ?? 20;
    return Math.round(km * costPerKm);
  }, [routeData, costPerKm]);

  // Submit trip
  const handleSubmitTrip = async () => {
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

    // Combine date + time
    const [h, m] = departureTimeStr.split(':').map(Number);
    const combinedDate = new Date(departureDate);
    combinedDate.setHours(h, m, 0, 0);

    const now = new Date();
    if (combinedDate.getTime() < now.getTime() + 15 * 60000) {
      setSubmissionError('Thời gian khởi hành phải sau thời điểm hiện tại ít nhất 15 phút.');
      return;
    }

    try {
      await createTripMutation({
        variables: {
          input: {
            vehicleId: vehicleToUse.id,
            departureTime: combinedDate.toISOString(),
            totalSeatsOffered: effectiveSeatsOffered,
            luggageAllowed: effectiveLuggageAllowed,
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
            costPerKm,
          },
        },
      });

      setSubmissionSuccess(true);
    } catch (err: any) {
      setSubmissionError(err?.message || 'Có lỗi xảy ra khi tạo chuyến đi. Vui lòng thử lại.');
    }
  };

  return {
    currentStep,
    setCurrentStep,
    // Step 1
    selectedVehicleId: selectedVehicle?.id ?? selectedVehicleId,
    setSelectedVehicleId: handleSelectVehicleId,
    selectedVehicle,
    approvedVehicles,
    loadingVehicles: isLoadingVehicles,
    seatsOffered: effectiveSeatsOffered,
    setSeatsOffered,
    luggageAllowed: effectiveLuggageAllowed,
    setLuggageAllowed,
    isInstantBooking,
    setIsInstantBooking,
    // Step 2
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
      router.push('/(tabs)/');
    },
  };
}
