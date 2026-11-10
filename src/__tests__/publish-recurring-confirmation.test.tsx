import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { PublishRecurringConfirmation } from '@/components/publish/publish-recurring-confirmation';
import type { usePublishTrip } from '@/hooks/use-publish-trip';

const mockPublish = jest.fn();
const mockReset = jest.fn();
const mockRefresh = jest.fn();
const template = {
  id: 'template',
  version: 1,
  weekdays: [1, 2, 3],
  localTime: '21:00',
  originName: 'A',
  destinationName: 'B',
};
const mockBatchPreview = {
  template,
  windowStart: '2026-11-06',
  windowEnd: '2026-11-12',
  dates: [
    { localDate: '2026-11-09', departureTime: '2026-11-09T14:00:00Z', state: 'ELIGIBLE' },
    {
      localDate: '2026-11-10',
      departureTime: '2026-11-10T14:00:00Z',
      state: 'BLOCKED',
      reason: 'Trùng lịch xe',
    },
    { localDate: '2026-11-11', departureTime: '2026-11-11T14:00:00Z', state: 'ELIGIBLE' },
  ],
};
jest.mock('@apollo/client/react', () => ({
  useQuery: () => ({
    data: { previewRecurringBatch: mockBatchPreview },
    loading: false,
    refetch: mockRefresh,
  }),
  useMutation: () => [mockPublish, { loading: false }],
}));

beforeEach(() => {
  mockPublish.mockReset();
  mockRefresh.mockReset();
  mockReset.mockClear();
});
jest.mock('expo-crypto', () => ({ randomUUID: () => 'request-1' }));
jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock('@/components/publish/publish-schedule-step', () => ({
  PublishScheduleStep: ({ recurringReview }: { recurringReview: React.ReactNode }) =>
    recurringReview,
}));

it('reviews eligibility inline, publishes only selected dates and retries an uncertain result with the same key', async () => {
  const wizard = {
    recurring: true,
    recurringWeekdays: [1, 2, 3],
    settingsReady: true,
    baseline: { isConfirmed: true, busy: false },
    isRouteCurrent: true,
    schedule: { isValid: true },
    costPerKm: 1200,
    settings: { minCostPerKm: 800, maxCostPerKm: 2500 },
    estimatedFareTotal: 12000,
    resetWizard: mockReset,
    setCurrentStep: jest.fn(),
    isSubmitting: false,
  } as unknown as ReturnType<typeof usePublishTrip>;
  const screen = await render(<PublishRecurringConfirmation wizard={wizard} template={template} />);
  expect(mockPublish).not.toHaveBeenCalled();
  expect(screen.getByText('Trùng lịch xe')).toBeTruthy();
  expect(screen.getAllByRole('checkbox')).toHaveLength(2);
  await screen.rerender(<PublishRecurringConfirmation wizard={wizard} template={null} />);
  expect(screen.queryAllByRole('checkbox')).toHaveLength(0);
  expect(screen.getByLabelText('Đang kiểm tra lịch…')).toBeDisabled();
  await screen.rerender(<PublishRecurringConfirmation wizard={wizard} template={template} />);

  await fireEvent.press(screen.getAllByRole('checkbox')[0]);
  mockPublish.mockRejectedValueOnce(new Error('network'));
  await fireEvent.press(screen.getByLabelText('Đăng 1 chuyến'));
  expect(screen.getByText(/Thử lại sẽ dùng cùng yêu cầu/)).toBeTruthy();
  await screen.rerender(
    <PublishRecurringConfirmation
      wizard={{ ...wizard, settingsReady: false }}
      template={template}
    />,
  );
  expect(screen.getByLabelText('Thử lại xác nhận đăng')).not.toBeDisabled();
  mockPublish.mockResolvedValueOnce({
    data: {
      publishRecurringBatch: {
        batchId: 'batch',
        state: 'PUBLISHED',
        tripIds: ['trip'],
        outcomes: [{ ...mockBatchPreview.dates[2], state: 'PUBLISHED', tripId: 'trip' }],
      },
    },
  });
  await fireEvent.press(screen.getByLabelText('Thử lại xác nhận đăng'));
  expect(mockPublish).toHaveBeenCalledTimes(2);
  const firstInput = mockPublish.mock.calls[0][0].variables.input;
  expect(firstInput.dates).toEqual(['2026-11-11']);
  expect(mockPublish.mock.calls[1][0].variables.input).toEqual(firstInput);
  expect(screen.getByText('Đã đăng 1 chuyến thành công')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Về trang chủ'));
  expect(mockReset).toHaveBeenCalledTimes(1);
});

it('shows dated blocking reasons returned by publication even when preview still says eligible', async () => {
  const wizard = {
    settingsReady: true,
    baseline: { isConfirmed: true },
    isRouteCurrent: true,
    schedule: { isValid: true },
    costPerKm: 1200,
    settings: { minCostPerKm: 800, maxCostPerKm: 2500 },
    recurring: true,
    recurringWeekdays: [1, 2, 3],
    estimatedFareTotal: 12000,
    setCurrentStep: jest.fn(),
  } as unknown as ReturnType<typeof usePublishTrip>;
  mockPublish.mockResolvedValueOnce({
    data: {
      publishRecurringBatch: {
        batchId: 'blocked',
        state: 'BLOCKED',
        tripIds: [],
        outcomes: [
          {
            ...mockBatchPreview.dates[0],
            state: 'BLOCKED',
            reason: 'Trùng lịch: bận từ 20:00 đến 22:00 ngày 09/11/2026',
          },
        ],
      },
    },
  });
  const screen = await render(<PublishRecurringConfirmation wizard={wizard} template={template} />);
  await fireEvent.press(screen.getByLabelText('Đăng 2 chuyến'));
  expect(screen.getByText('Trùng lịch: bận từ 20:00 đến 22:00 ngày 09/11/2026')).toBeTruthy();
  expect(screen.queryByText(/Đã đăng .* thành công/)).toBeNull();
});
