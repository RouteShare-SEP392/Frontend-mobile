/* eslint-disable @typescript-eslint/no-require-imports -- Native mocks load primitives inside factories. */
import React from 'react';
import { render } from '@testing-library/react-native';
import TripSearchResultsScreen from '../../app/trip-search-results';
let mockAnimateOnMount: boolean | undefined;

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
  BottomSheetFlatList: () => null,
}));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: require('react-native').View,
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));
jest.mock('@/components/results/search-summary-bar', () => ({ SearchSummaryBar: () => null }));
jest.mock('@/components/results/results-filter-pills', () => ({ ResultsFilterPills: () => null }));
jest.mock('@/components/results/trip-result-card', () => ({ TripResultCard: () => null }));
jest.mock('@/hooks/use-trip-results', () => ({
  useTripResults: () => ({
    results: [],
    filter: 'all',
    setFilter: jest.fn(),
    hasTripNearRequestedTime: true,
    fareEstimate: null,
    loading: false,
    error: null,
    refetch: jest.fn(),
    editSearch: jest.fn(),
    openTrip: jest.fn(),
    requestedAt: new Date(),
  }),
}));
it('renders results without raw text as a direct bottom-sheet child', async () => {
  const screen = await render(<TripSearchResultsScreen />);
  expect(screen.getByText('0 chuyến')).toBeTruthy();
});
it('opens results after the sheet has measured its container and custom handle', async () => {
  await render(<TripSearchResultsScreen />);
  expect(mockAnimateOnMount).toBe(true);
});
