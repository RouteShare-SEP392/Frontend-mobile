import React from 'react';
import { Alert } from 'react-native';
import { PublishScheduleStep } from '../components/publish/publish-schedule-step';
import { renderHook, act, render, waitFor, fireEvent } from '@testing-library/react-native';
import { usePublishTrip } from '../hooks/use-publish-trip';
const mockMutation = jest.fn(),
  mockPreview = jest.fn(),
  mockRefetch = jest.fn().mockResolvedValue({});
let mockParams: { recurring?: string; editTripId?: string; recurringTemplateId?: string } = {};
const mockPush = jest.fn();
let mockRequestNumber = 0;
jest.mock('expo-crypto', () => ({ randomUUID: () => `request-${++mockRequestNumber}` }));
const mockSetParams = jest.fn((value: { recurring: string }) => {
  mockParams = { ...mockParams, ...value };
});
let mockConfig = {
  data: {
    appSettings: {
      minCostPerKm: 800,
      maxCostPerKm: 2500,
      maxStopWaitMinutes: 30,
      minDepartureLeadMinutes: 15,
    },
  },
  error: undefined as Error | undefined,
  refetch: mockRefetch,
};
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, setParams: mockSetParams }),
  useLocalSearchParams: () => mockParams,
}));
jest.mock('@apollo/client/react', () => ({
  useApolloClient: () => mockClient,
  useMutation: () => [mockMutation, { loading: false }],
  useLazyQuery: () => [mockPreview, { loading: false }],
  useQuery: () => mockConfig,
}));
const a = { label: 'A', latitude: 10, longitude: 106 },
  b = { label: 'B', latitude: 11, longitude: 107 },
  stop = { label: 'Nghỉ', latitude: 10.5, longitude: 106.5 };
const route = {
  distanceMeters: 10000,
  distanceKm: 10,
  durationSeconds: 2400,
  durationMinutes: 40,
  polyline: '',
  points: [a, stop, b],
  maxStopWaitMinutes: 30,
  legs: [
    {
      sequenceOrder: 0,
      distanceMeters: 5000,
      durationSeconds: 1200,
      polyline: '',
      points: [a, stop],
    },
    {
      sequenceOrder: 1,
      distanceMeters: 5000,
      durationSeconds: 1200,
      polyline: '',
      points: [stop, b],
    },
  ],
};
const mockClient = {
  query: jest.fn(async () => ({
    data: { prepareTripBaseline: mockBaseline, tripBaseline: mockBaseline },
  })),
};
const mockBaseline = {
  baselineRouteId: 'id',
  expiresAt: new Date(Date.now() + 86400000).toISOString(),
  maxWaypointDistanceMeters: 1000,
  allowedAreaGeoJson: JSON.stringify({
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'Polygon',
      coordinates: [
        [
          [105, 9],
          [108, 9],
          [108, 12],
          [105, 12],
          [105, 9],
        ],
      ],
    },
  }),
  route,
};
const vehicle = {
  id: 'v',
  isActive: true,
  verificationStatus: 'APPROVED',
  seatCapacity: 4,
  vehicleType: 'CAR_4_SEATS',
};
beforeEach(() => {
  mockParams = {};
  mockPush.mockClear();
  mockSetParams.mockClear();
  mockMutation.mockReset().mockResolvedValue({ data: { createTrip: { id: 'trip' } } });
  mockPreview.mockReset().mockResolvedValue({ data: { previewTripRoute: route } });
  mockConfig.error = undefined;
});
async function ready(refreshEligibility?: () => Promise<unknown>, price = 1350) {
  const hook = await renderHook(() =>
    usePublishTrip([vehicle] as never, false, refreshEligibility),
  );
  await act(async () => {
    hook.result.current.setOrigin(a);
    hook.result.current.setDestination(b);
    if (Number.isFinite(price)) hook.result.current.setCostPerKm(price);
  });
  await act(async () => {
    await hook.result.current.computeAndGoToStep3();
  });
  await act(async () => {
    await hook.result.current.confirmBaselineAndGoToStep3();
  });
  await act(async () => {
    hook.result.current.addWaypoint(stop);
  });
  await waitFor(() => expect(hook.result.current.isRouteCurrent).toBe(true));
  return hook;
}
it('submits selected waypoint departures, omits derived arrival and preserves auto booking choice', async () => {
  const { result } = await ready();
  const id = result.current.waypoints[0].id;
  const chosen = new Date(Date.parse(result.current.departureIso!) + 30 * 60000).toISOString();
  await act(async () => {
    result.current.setWaypointDeparture(id, chosen);
    result.current.setIsInstantBooking(true);
  });
  await act(async () => result.current.handleSubmitTrip());
  expect(mockMutation).toHaveBeenCalledTimes(1);
  const input = mockMutation.mock.calls[0][0].variables.input;
  expect(input.bookingPointPolicy).toBe('PUBLISHED_STOPS_V1');
  expect(input.waypoints[0]).toMatchObject({ allowsPickup: true, allowsDropoff: true });
  expect(input.isInstantBooking).toBe(true);
  expect(input.costPerKm).toBe(1350);
  expect(input.waypoints[0]).toMatchObject({ plannedDepartureTime: chosen });
  expect(input.waypoints[0].plannedArrivalTime).toBeUndefined();
  expect(result.current.submissionSuccess).toBe(true);
});
it('defaults fresh drafts to the configured minimum and allows an explicit rate', async () => {
  const { result } = await ready(undefined, Number.NaN);
  expect(result.current.costPerKm).toBe(800);
  await act(async () => result.current.setCostPerKm(1350));
  expect(result.current.costPerKm).toBe(1350);
  await act(async () => result.current.clearDraft());
  expect(result.current.costPerKm).toBe(800);
});
it('blocks invalid selected time and keeps it in the draft', async () => {
  const { result } = await ready();
  const id = result.current.waypoints[0].id;
  const chosen = result.current.departureIso!;
  await act(async () => result.current.setWaypointDeparture(id, chosen));
  await act(async () => result.current.handleSubmitTrip());
  expect(mockMutation).not.toHaveBeenCalled();
  expect(result.current.waypoints[0].departureIso).toBe(chosen);
});
it('blocks publication outside the next seven calendar dates', async () => {
  const { result } = await ready();
  await act(async () => result.current.setDepartureDate(new Date(Date.now() + 9 * 86400000)));
  await act(async () => result.current.handleSubmitTrip());
  expect(mockMutation).not.toHaveBeenCalled();
  expect(result.current.submissionError).toContain('7 ngày');
});
it('does not send a duplicate submit while the first one is pending', async () => {
  let resolve!: (value: unknown) => void;
  mockMutation.mockReturnValueOnce(
    new Promise((r) => {
      resolve = r;
    }),
  );
  const { result } = await ready();
  let first!: Promise<void>, second!: Promise<void>;
  await act(async () => {
    first = result.current.handleSubmitTrip();
    second = result.current.handleSubmitTrip();
  });
  expect(mockMutation).toHaveBeenCalledTimes(1);
  await act(async () => result.current.setRecurring(true));
  expect(mockSetParams).not.toHaveBeenCalled();
  await act(async () => {
    resolve({ data: { createTrip: { id: 'trip' } } });
    await Promise.all([first, second]);
  });
});
it('masks server errors and retains waypoints for retry', async () => {
  mockMutation.mockRejectedValue(new Error('secret raw SQL'));
  const { result } = await ready();
  await act(async () => result.current.handleSubmitTrip());
  expect(result.current.submissionSuccess).toBe(false);
  expect(result.current.submissionError).not.toContain('SQL');
  expect(result.current.waypoints).toHaveLength(1);
  expect(result.current.routeData).not.toBeNull();
  expect(result.current.isRouteCurrent).toBe(true);
});

it('opens wallet top-up from step five and retries the same trip draft', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  try {
    const message =
      'Cần có 12.000 đ trong ví để đăng chuyến (phí nền tảng dự kiến: 12.000 đ). Bạn cần nạp thêm 2.000 đ.';
    mockMutation.mockRejectedValueOnce({
      errors: [{ message, extensions: { code: 'DRIVER_FEE_BALANCE_EXHAUSTED' } }],
    });
    const { result } = await ready();
    await act(async () => result.current.setCurrentStep(5));
    await act(async () => result.current.handleSubmitTrip());
    expect(result.current.currentStep).toBe(5);
    expect(result.current.submissionError).toBe(message);
    alert.mock.calls[0][2]?.find((button) => button.text === 'Mở Ví')?.onPress?.();
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/wallet-detail',
      params: { fromPublish: '1' },
    });
    await act(async () => result.current.handleSubmitTrip());
    expect(mockMutation.mock.calls[1][0]).toEqual(mockMutation.mock.calls[0][0]);
    expect(result.current.submissionSuccess).toBe(true);
  } finally {
    alert.mockRestore();
  }
});

it('shows suspension rejection without discarding the confirmed route or current step', async () => {
  const message =
    'Tài khoản tài xế của bạn đang bị tạm khóa quyền tạo chuyến đến 20:32:42 27/10/2026 do vi phạm quy chế hoạt động.';
  mockMutation.mockRejectedValue({ errors: [{ message }] });
  const refreshEligibility = jest.fn().mockResolvedValue(undefined);
  const { result } = await ready(refreshEligibility);
  await act(async () => result.current.setCurrentStep(5));
  await act(async () => result.current.handleSubmitTrip());
  expect(result.current.submissionError).toBe(message);
  expect(result.current.currentStep).toBe(5);
  expect(result.current.routeData).not.toBeNull();
  expect(result.current.baseline.isConfirmed).toBe(true);
  expect(refreshEligibility).toHaveBeenCalledTimes(1);
});

it('invalidates only an expired baseline and asks for route confirmation', async () => {
  const message = 'Tuyến tham chiếu đã hết hiệu lực. Vui lòng xác nhận lại tuyến.';
  mockMutation.mockRejectedValue({ errors: [{ message }] });
  const { result } = await ready();
  await act(async () => result.current.setCurrentStep(5));
  await act(async () => result.current.handleSubmitTrip());
  expect(result.current.submissionError).toBe(message);
  expect(result.current.currentStep).toBe(2);
  expect(result.current.routeData).toBeNull();
});

it('disables the screen submit button when a selected departure is invalid', async () => {
  const { result } = await ready();
  const id = result.current.waypoints[0].id;
  await act(async () => result.current.setWaypointDeparture(id, result.current.departureIso!));
  const screen = await render(<PublishScheduleStep wizard={result.current} />);
  expect(screen.getByLabelText('Đăng chuyến đi')).toBeDisabled();
  expect(screen.getByText('Lịch trình dự kiến')).toBeTruthy();
  expect(
    screen.getByText('Lịch trình chưa hợp lệ. Kiểm tra giờ và điểm dừng ở trên.'),
  ).toBeTruthy();
});

it('blocks final submission when effective policy cannot be loaded', async () => {
  const hook = await ready();
  mockConfig.error = new Error('network');
  await hook.rerender(undefined);
  const screen = await render(<PublishScheduleStep wizard={hook.result.current} />);
  expect(screen.getByLabelText('Đăng chuyến đi')).toBeDisabled();
});

it('switches publication modes in place without discarding the prepared draft or publishing a trip directly', async () => {
  const { result, rerender } = await ready();
  const previews = mockPreview.mock.calls.length;
  const draft = {
    vehicle: result.current.selectedVehicleId,
    origin: result.current.origin,
    destination: result.current.destination,
    waypoints: result.current.waypoints,
    route: result.current.routeData,
  };
  await act(async () => result.current.setRecurring(true));
  expect(mockSetParams).toHaveBeenCalledWith({ recurring: '1' });
  await rerender(undefined);
  expect(result.current.recurring).toBe(true);
  expect({
    vehicle: result.current.selectedVehicleId,
    origin: result.current.origin,
    destination: result.current.destination,
    waypoints: result.current.waypoints,
    route: result.current.routeData,
  }).toEqual(draft);
  expect(mockPreview).toHaveBeenCalledTimes(previews);
  expect(mockMutation).not.toHaveBeenCalled();
  await act(async () => result.current.setRecurring(false));
  await rerender(undefined);
  expect(result.current.recurring).toBe(false);
  await act(async () => result.current.setRecurring(true));
  await rerender(undefined);
  mockMutation.mockResolvedValueOnce({ data: { saveRecurringTripTemplate: { id: 'template' } } });
  await act(async () => result.current.handleSubmitTrip());
  expect(mockMutation).toHaveBeenCalledTimes(1);
  expect(mockMutation.mock.calls[0][0].variables.input).toMatchObject({
    weekdays: [1, 2, 3, 4, 5],
    trip: { vehicleId: draft.vehicle },
  });
  expect(result.current.recurringTemplate?.id).toBe('template');
  expect(mockPush).not.toHaveBeenCalled();
});
it('does not allow published-trip edits to switch publication mode', async () => {
  mockParams = { editTripId: 'existing', recurring: '1' };
  const { result } = await renderHook(() => usePublishTrip([vehicle] as never, false));
  await act(async () => result.current.setRecurring(true));
  expect(result.current.recurring).toBe(false);
  expect(mockSetParams).not.toHaveBeenCalled();
});

it('saves a past-today recurring time on a future occurrence while preserving rest offsets and single-trip checks', async () => {
  mockParams = { recurring: '1' };
  const { result, rerender } = await ready();
  const today = new Date();
  await act(async () => {
    result.current.setDepartureDate(today);
    result.current.setDepartureTimeStr('00:00');
  });
  const original = result.current.departureIso!;
  const restDeparture = new Date(Date.parse(original) + 30 * 60000).toISOString();
  await act(async () =>
    result.current.setWaypointDeparture(result.current.waypoints[0].id, restDeparture),
  );
  mockMutation.mockResolvedValueOnce({ data: { saveRecurringTripTemplate: { id: 'template' } } });
  await act(async () => result.current.handleSubmitTrip());
  expect(mockMutation).toHaveBeenCalledTimes(1);
  const trip = mockMutation.mock.calls[0][0].variables.input.trip;
  expect(trip.bookingPointPolicy).toBe('PUBLISHED_STOPS_V1');
  expect(trip.waypoints[0]).toMatchObject({ allowsPickup: true, allowsDropoff: true });
  expect(Date.parse(trip.departureTime)).toBeGreaterThan(Date.now());
  expect(Date.parse(trip.waypoints[0].plannedDepartureTime) - Date.parse(trip.departureTime)).toBe(
    30 * 60000,
  );
  expect(result.current.waypoints[0].departureIso).toBe(restDeparture);
  mockMutation.mockClear();
  await act(async () => result.current.setRecurring(false));
  await rerender(undefined);
  await act(async () => result.current.handleSubmitTrip());
  expect(mockMutation).not.toHaveBeenCalled();
  expect(result.current.submissionError).toContain('ít nhất');
});

it('reviews recurring weekdays without editing them at step five and sends schedule edits back to step two', async () => {
  mockParams = { recurring: '1' };
  const { result } = await ready();
  const screen = await render(<PublishScheduleStep wizard={result.current} />);
  expect(screen.queryByText('Dọc lộ trình')).toBeNull();
  expect(result.current.bookingPointPolicy).toBe('PUBLISHED_STOPS_V1');
  await fireEvent.press(screen.getByLabelText('Sửa lịch chạy'));
  expect(result.current.currentStep).toBe(2);
});

it('prepares a recurring batch at step five without publishing, then updates the same template after edits', async () => {
  mockParams = { recurring: '1' };
  const { result } = await ready();
  mockMutation.mockResolvedValueOnce({
    data: { saveRecurringTripTemplate: { id: 'template', version: 1 } },
  });
  await act(async () => result.current.setCurrentStep(5));
  await waitFor(() => expect(result.current.recurringTemplate?.version).toBe(1));
  expect(mockMutation).toHaveBeenCalledTimes(1);
  expect(result.current.submissionSuccess).toBe(false);
  expect(mockPush).not.toHaveBeenCalled();
  mockMutation.mockResolvedValueOnce({
    data: { saveRecurringTripTemplate: { id: 'template', version: 2 } },
  });
  await act(async () => result.current.setDriverNotes('Không hút thuốc'));
  expect(result.current.recurringTemplate).toBeNull();
  await waitFor(() => expect(result.current.recurringTemplate?.version).toBe(2));
  expect(mockMutation.mock.calls[1][0].variables).toMatchObject({
    id: 'template',
    expectedVersion: 1,
  });
  expect(result.current.submissionSuccess).toBe(false);
});

it('does not turn delayed recurring preparation into a single-trip publish after changing mode', async () => {
  mockParams = { recurring: '1' };
  const { result, rerender } = await ready();
  await act(async () => result.current.setCurrentStep(5));
  await act(async () => result.current.setRecurring(false));
  await rerender(undefined);
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 450));
  });
  expect(mockMutation).not.toHaveBeenCalled();
  expect(result.current.submissionSuccess).toBe(false);
});

it('retries the exact template save after an uncertain response even when the clock moves', async () => {
  mockParams = { recurring: '1' };
  const { result } = await ready();
  mockMutation.mockRejectedValueOnce(new Error('lost response'));
  await act(async () => result.current.handleSubmitTrip());
  const original = JSON.parse(JSON.stringify(mockMutation.mock.calls[0][0].variables));
  expect(original.input.clientRequestId).toEqual(expect.any(String));
  const time = Date.now();
  const clock = jest.spyOn(Date, 'now').mockReturnValue(time + 8 * 86400000);
  mockMutation.mockResolvedValueOnce({
    data: { saveRecurringTripTemplate: { id: 'saved', version: 1 } },
  });
  try {
    await act(async () => result.current.handleSubmitTrip());
    expect(mockMutation.mock.calls[1][0].variables).toEqual(original);
    expect(result.current.recurringTemplate?.id).toBe('saved');
  } finally {
    clock.mockRestore();
  }
});

it('loads an owned reusable template into the wizard and saves corrections to the same template', async () => {
  mockParams = { recurringTemplateId: 'existing-template' };
  const departureTime = new Date(Date.now() + 86400000).toISOString();
  mockPreview.mockResolvedValueOnce({
    data: {
      recurringTripTemplateDraft: {
        template: { id: 'existing-template', version: 4, weekdays: [1, 3], localTime: '09:00' },
        trip: {
          vehicleId: 'v',
          departureTime,
          totalSeatsOffered: 2,
          costPerKm: 1400,
          isInstantBooking: true,
          luggageAllowed: 'SMALL',
          driverNotes: 'Đã lưu',
          origin: { ...a, stopAddress: 'A' },
          destination: { ...b, stopAddress: 'B' },
          waypoints: [],
        },
      },
    },
  });
  const { result } = await renderHook(() => usePublishTrip([vehicle] as never, false));
  await waitFor(() => expect(result.current.driverNotes).toBe('Đã lưu'));
  expect(result.current.recurring).toBe(true);
  expect(result.current.costPerKm).toBe(1400);
  expect(result.current.recurringWeekdays).toEqual([1, 3]);
  await act(async () => result.current.setRecurring(false));
  expect(mockSetParams).not.toHaveBeenCalled();
  await act(async () => result.current.computeAndGoToStep3());
  await act(async () => result.current.confirmBaselineAndGoToStep3());
  await waitFor(() => expect(result.current.isRouteCurrent).toBe(true));
  mockMutation.mockResolvedValueOnce({
    data: { saveRecurringTripTemplate: { id: 'existing-template', version: 5 } },
  });
  await act(async () => result.current.handleSubmitTrip());
  expect(mockMutation.mock.calls[0][0].variables).toMatchObject({
    id: 'existing-template',
    expectedVersion: 4,
  });
});

it('allows correcting a definitive rejection returned when replaying an uncertain template save', async () => {
  mockParams = { recurring: '1' };
  const { result } = await ready();
  mockMutation.mockRejectedValueOnce(new Error('lost response'));
  await act(async () => result.current.handleSubmitTrip());
  expect(result.current.templateSaveUncertain).toBe(true);
  mockMutation.mockRejectedValueOnce({
    errors: [{ message: 'Tuyến tham chiếu đã hết hiệu lực. Vui lòng xác nhận lại tuyến.' }],
  });
  await act(async () => result.current.handleSubmitTrip());
  expect(result.current.templateSaveUncertain).toBe(false);
  expect(result.current.baseline.isConfirmed).toBe(false);
  expect(result.current.currentStep).toBe(2);
});

it('tracks stop count and clears the draft on reset', async () => {
  const { result } = await ready();
  expect(result.current.bookingPointPolicy).toBe('PUBLISHED_STOPS_V1');
  await act(async () => result.current.removeWaypoint(result.current.waypoints[0].id));
  expect(result.current.bookingPointPolicy).toBe('ALONG_ROUTE_V1');
  await act(async () => result.current.clearDraft());
  expect(result.current.bookingPointPolicy).toBe('ALONG_ROUTE_V1');
});

it('restores full-route selection when the final draft rest is removed', async () => {
  const { result } = await ready();
  await act(async () => result.current.removeWaypoint(result.current.waypoints[0].id));
  expect(result.current.bookingPointPolicy).toBe('ALONG_ROUTE_V1');
  await act(async () => result.current.setNoRestPolicy('ENDPOINTS_ONLY_V1'));
  expect(result.current.bookingPointPolicy).toBe('ENDPOINTS_ONLY_V1');
  await act(async () => {
    result.current.addWaypoint(stop);
  });
  expect(result.current.bookingPointPolicy).toBe('PUBLISHED_STOPS_V1');
  await waitFor(() => expect(result.current.isRouteCurrent).toBe(true));
  await act(async () => result.current.removeWaypoint(result.current.waypoints[0].id));
  expect(result.current.bookingPointPolicy).toBe('ENDPOINTS_ONLY_V1');
  await act(async () => result.current.handleSubmitTrip());
  expect(mockMutation.mock.calls[0][0].variables.input.bookingPointPolicy).toBe(
    'ENDPOINTS_ONLY_V1',
  );
});
