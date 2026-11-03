import React from 'react';
import { PublishScheduleStep } from '../components/publish/publish-schedule-step';
import { renderHook, act, render, waitFor } from '@testing-library/react-native';
import { usePublishTrip } from '../hooks/use-publish-trip';
import { ALL_DAYS } from '@/lib/format-days';
import { useRecurringTripsStore } from '@/stores/use-recurring-trips-store';
const mockMutation = jest.fn(),
  mockPreview = jest.fn(),
  mockRefetch = jest.fn().mockResolvedValue({});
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
jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn() }) }));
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
  mockMutation.mockReset().mockResolvedValue({ data: { createTrip: { id: 'trip' } } });
  mockPreview.mockReset().mockResolvedValue({ data: { previewTripRoute: route } });
  mockConfig.error = undefined;
});
async function ready(refreshEligibility?: () => Promise<unknown>) {
  const hook = await renderHook(() =>
    usePublishTrip([vehicle] as never, false, refreshEligibility),
  );
  await act(async () => {
    hook.result.current.setOrigin(a);
    hook.result.current.setDestination(b);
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
  expect(input.isInstantBooking).toBe(true);
  expect(input.waypoints[0]).toMatchObject({ plannedDepartureTime: chosen });
  expect(input.waypoints[0].plannedArrivalTime).toBeUndefined();
  expect(result.current.submissionSuccess).toBe(true);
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
  expect(screen.getByRole('alert')).toBeTruthy();
});

it('blocks final submission when effective policy cannot be loaded', async () => {
  const hook = await ready();
  mockConfig.error = new Error('network');
  await hook.rerender(undefined);
  const screen = await render(<PublishScheduleStep wizard={hook.result.current} />);
  expect(screen.getByLabelText('Đăng chuyến đi')).toBeDisabled();
});

describe('recurring series (mock)', () => {
  const dayKeyIn = (days: number) =>
    new Date(Date.now() + 7 * 3600000 + days * 86400000).toISOString().slice(0, 10);
  const enableEveryDay = async (result: { current: ReturnType<typeof usePublishTrip> }) => {
    await act(async () => result.current.recurrence.setEnabled(true));
    for (const day of ALL_DAYS)
      if (!result.current.recurrence.days.includes(day))
        await act(async () => result.current.recurrence.toggleDay(day));
  };
  const validDeparture = async (result: { current: ReturnType<typeof usePublishTrip> }) => {
    for (const p of result.current.waypoints)
      await act(async () => result.current.setWaypointDeparture(p.id, undefined));
  };
  const conflictOn = (dayKey: string) => ({
    myPublishedTrips: [
      {
        status: 'PUBLISHED',
        departureTime: `${dayKey}T00:00:00.000Z`,
        estimatedArrivalTime: `${dayKey}T02:00:00.000Z`,
      },
    ],
  });
  const data = mockConfig.data;
  beforeEach(() => useRecurringTripsStore.getState().resetSeries());
  afterEach(() => {
    mockConfig.data = data;
  });

  it('saves the series locally without creating any real trip', async () => {
    const { result } = await ready();
    await validDeparture(result);
    await enableEveryDay(result);
    expect(result.current.recurrence.planned).toHaveLength(7);
    await act(async () => result.current.handleSubmitTrip());
    expect(mockMutation).not.toHaveBeenCalled();
    expect(result.current.submissionSuccess).toBe(true);
    expect(result.current.recurrence.createdCount).toBe(7);
    expect(useRecurringTripsStore.getState().series[0].trips).toHaveLength(7);
  });

  it('blocks saving until conflicting dates are skipped, then leaves them out', async () => {
    mockConfig.data = { ...data, ...conflictOn(dayKeyIn(2)) };
    const { result } = await ready();
    await validDeparture(result);
    await enableEveryDay(result);
    await act(async () => result.current.handleSubmitTrip());
    expect(result.current.submissionSuccess).toBe(false);
    expect(result.current.submissionError).toContain('Có 1 ngày trùng');
    await act(async () => result.current.recurrence.skipConflicts());
    await act(async () => result.current.handleSubmitTrip());
    const [series] = useRecurringTripsStore.getState().series;
    expect(series.trips).toHaveLength(6);
    expect(series.skippedDayKeys).toEqual([dayKeyIn(2)]);
  });

  it('refuses a series with no weekday selected', async () => {
    const { result } = await ready();
    await act(async () => result.current.recurrence.setEnabled(true));
    await act(async () => result.current.recurrence.toggleDay(result.current.recurrence.days[0]));
    expect(result.current.recurrence.blockReason).toContain('ít nhất 1 ngày');
  });

  it('shows the preview and blocks the button on screen until a weekday is chosen', async () => {
    const { result } = await ready();
    await validDeparture(result);
    await enableEveryDay(result);
    const screen = await render(<PublishScheduleStep wizard={result.current} />);
    expect(screen.getByLabelText('Tạo chuỗi 7 chuyến')).toBeEnabled();
    expect(screen.getAllByText('Sẽ tạo')).toHaveLength(7);
    expect(screen.getByText(/Bản mô phỏng/)).toBeTruthy();
    for (const day of ALL_DAYS) await act(async () => result.current.recurrence.toggleDay(day));
    const empty = await render(<PublishScheduleStep wizard={result.current} />);
    expect(empty.getByLabelText('Tạo chuỗi 0 chuyến')).toBeDisabled();
    expect(empty.getByText('Vui lòng chọn ít nhất 1 ngày trong tuần.')).toBeTruthy();
  });
});
