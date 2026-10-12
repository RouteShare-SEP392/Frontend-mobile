import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { PublishStepHeader } from '@/components/publish/publish-step-header';
import { PublishCostFields } from '@/components/publish/publish-cost-fields';
import { PublishRoutePreview } from '@/components/publish/publish-route-preview';
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0 }),
  SafeAreaView: require('react-native').View,
}));
jest.mock('@gorhom/bottom-sheet', () => ({ BottomSheetScrollView: require('react-native').View }));
jest.mock('@/components/map/map-sheet-layout', () => ({
  MapSheetLayout: ({ children }: { children: React.ReactNode }) => children,
}));
jest.mock('@/components/map/route-map', () => ({ RouteMap: () => null }));
jest.mock('@/components/publish/publish-waypoint-editor', () => ({
  PublishWaypointEditor: () => null,
}));
const base = {
  currentStep: 3,
  origin: { label: 'A' },
  destination: { label: 'B' },
  routeData: { points: [], distanceKm: 12, durationMinutes: 30 },
  waypoints: [],
  baseline: { isConfirmed: true, busy: false },
  settingsReady: true,
  isRouteCurrent: true,
  schedule: { isValid: true, stops: [] },
  settings: { minCostPerKm: 800, maxCostPerKm: 2500 },
  costPerKm: 1200,
  estimatedFareTotal: 14400,
  setCurrentStep: jest.fn(),
  setCostPerKm: jest.fn(),
};
beforeEach(() => {
  base.setCurrentStep.mockClear();
  base.setCostPerKm.mockClear();
});
it('keeps progress and back navigation visible on all five steps', async () => {
  for (let step = 1; step <= 5; step++) {
    const back = jest.fn();
    const ui = await render(<PublishStepHeader step={step} onBack={back} />);
    expect(ui.getByLabelText(`Tiến độ: bước ${step} trên 5`)).toBeTruthy();
    await fireEvent.press(ui.getByLabelText('Quay lại bước trước'));
    expect(back).toHaveBeenCalledTimes(1);
    await ui.unmount();
  }
});
it('lets the driver type a price and explains the allowed range', async () => {
  const ui = await render(<PublishCostFields wizard={base as never} />);
  expect(ui.getByText('Cho phép: 800 – 2.500 đ/km')).toBeTruthy();
  await fireEvent.changeText(ui.getByLabelText('Nhập đơn giá san sẻ mỗi km'), '1350');
  expect(base.setCostPerKm).toHaveBeenLastCalledWith(1350);
  await fireEvent.changeText(ui.getByLabelText('Nhập đơn giá san sẻ mỗi km'), '');
  expect(base.setCostPerKm).toHaveBeenLastCalledWith(Number.NaN);
});
it('advances stop editing to price review and price review to final confirmation', async () => {
  const stops = await render(<PublishRoutePreview wizard={base as never} />);
  await fireEvent.press(stops.getByLabelText('Tiếp tục đến lộ trình và chi phí'));
  expect(base.setCurrentStep).toHaveBeenLastCalledWith(4);
  await stops.unmount();
  const price = await render(<PublishRoutePreview wizard={{ ...base, currentStep: 4 } as never} />);
  await fireEvent.press(price.getByLabelText('Tiếp tục đến xác nhận đăng'));
  expect(base.setCurrentStep).toHaveBeenLastCalledWith(5);
  expect(price.queryByText('Đăng chuyến đi', { exact: true })).toBeTruthy();
});
it('blocks continuing with an invalid price instead of silently adjusting it', async () => {
  const ui = await render(
    <PublishRoutePreview wizard={{ ...base, currentStep: 4, costPerKm: 799 } as never} />,
  );
  await fireEvent.press(ui.getByLabelText('Tiếp tục đến xác nhận đăng'));
  expect(base.setCurrentStep).not.toHaveBeenCalled();
  expect(ui.getByText('Nhập đơn giá trong khoảng cho phép để tiếp tục.')).toBeTruthy();
});
