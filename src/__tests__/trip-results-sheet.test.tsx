/* eslint-disable @typescript-eslint/no-require-imports -- Native mocks load primitives inside factories. */
import React from 'react';
import { render } from '@testing-library/react-native';
import TripSearchResultsScreen from '../../app/trip-search-results';
let mockAnimateOnMount: boolean | undefined;
let mockHasResults = false;

jest.mock('@/components/map/map-sheet-layout', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    MapSheetLayout: ({
      children,
      animateOnMount,
    }: {
      children: React.ReactNode;
      animateOnMount?: boolean;
    }) => {
      mockAnimateOnMount = animateOnMount;
      for (const child of React.Children.toArray(children)) {
        if (typeof child === 'string' || typeof child === 'number') {
          throw new Error('Raw text must not be a direct BottomSheet child');
        }
      }
      return <View>{children}</View>;
    },
  };
});
jest.mock('@/components/map/route-map', () => ({ RouteMap: () => null }));
jest.mock('@gorhom/bottom-sheet', () => ({
  __esModule: true,
  default: () => null,
  BottomSheetFlatList: ({
    data,
    ListEmptyComponent,
  }: {
    data: unknown[];
    ListEmptyComponent: React.ReactNode;
  }) => (data.length ? null : ListEmptyComponent),
}));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: require('react-native').View,
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));
jest.mock('@/components/results/search-summary-bar', () => ({ SearchSummaryBar: () => null }));
jest.mock('@/components/results/results-filter-pills', () => {
  const { Text } = require('react-native');
  return { ResultsFilterPills: () => <Text>Bộ sắp xếp</Text> };
});
jest.mock('@/components/results/trip-result-card', () => ({ TripResultCard: () => null }));
jest.mock('@/hooks/use-trip-results', () => ({
  useTripResults: () => ({
    results: mockHasResults ? [{ id: 'trip-1' }] : [],
    filter: 'all',
    setFilter: jest.fn(),
    requestedLabel: '01:30 · T3, 24 Th11 2026',
    fareEstimate: null,
    loading: false,
    error: null,
    refetch: jest.fn(),
    editSearch: jest.fn(),
    openTrip: jest.fn(),
    requestedAt: new Date(),
  }),
}));
it('shows the edit action without sorting or nearby-trip claims when empty', async () => {
  const screen = await render(<TripSearchResultsScreen />);
  expect(screen.getByRole('button', { name: 'Đổi tìm kiếm' })).toBeTruthy();
  expect(screen.queryByText(/chuyến gần nhất/)).toBeNull();
  expect(screen.queryByText('Bộ sắp xếp')).toBeNull();
  expect(mockAnimateOnMount).toBe(true);
});

it('describes backend-matched trips and shows the sorting controls', async () => {
  mockHasResults = true;
  try {
    const screen = await render(<TripSearchResultsScreen />);
    expect(screen.getByText(/gần giờ bạn chọn/)).toBeTruthy();
    expect(screen.queryByText(/Đây là các chuyến gần nhất/)).toBeNull();
    expect(screen.getByText('Bộ sắp xếp')).toBeTruthy();
  } finally {
    mockHasResults = false;
  }
});
