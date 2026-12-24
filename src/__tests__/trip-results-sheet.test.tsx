/* eslint-disable @typescript-eslint/no-require-imports -- Native mocks load primitives inside factories. */
import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import TripSearchResultsScreen from '../../app/trip-search-results';
let mockAnimateOnMount: boolean | undefined;
let mockHasResults = false;
let mockExpanded = false;
const mockReset = jest.fn();
let mockPickupTrip: unknown;

jest.mock('@/components/map/map-sheet-layout', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    MapSheetLayout: ({
      children,
      animateOnMount,
      renderMap,
    }: {
      children: React.ReactNode;
      animateOnMount?: boolean;
      renderMap: (frame: {
        height: number;
        padding: { top: number; bottom: number; left: number; right: number };
      }) => React.ReactNode;
    }) => {
      mockAnimateOnMount = animateOnMount;
      for (const child of React.Children.toArray(children)) {
        if (typeof child === 'string' || typeof child === 'number') {
          throw new Error('Raw text must not be a direct BottomSheet child');
        }
      }
      return (
        <View>
          {renderMap({ height: 400, padding: { top: 0, bottom: 0, left: 0, right: 0 } })}
          {children}
        </View>
      );
    },
  };
});
jest.mock('@apollo/client/react', () => ({ useQuery: () => ({ data: undefined }) }));
jest.mock('@/components/map/route-map', () => ({
  RouteMap: () => {
    throw Error('Unexpected Directions lookup');
  },
}));
jest.mock('@/components/map/goong-interactive-map', () => {
  const { Text } = require('react-native');
  return {
    GoongInteractiveMap: ({
      markers,
    }: {
      markers: { id: string; latitude: number; longitude: number }[];
    }) => (
      <Text>
        {JSON.stringify(markers.map(({ id, latitude, longitude }) => [id, latitude, longitude]))}
      </Text>
    ),
  };
});
jest.mock('@gorhom/bottom-sheet', () => ({
  __esModule: true,
  default: () => null,
  BottomSheetFlatList: ({
    data,
    ListEmptyComponent,
    renderItem,
  }: {
    data: unknown[];
    ListEmptyComponent: React.ReactNode;
    renderItem: (props: { item: unknown }) => React.ReactNode;
  }) => (data.length ? renderItem({ item: data[0] }) : ListEmptyComponent),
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
    results: mockPickupTrip ? [mockPickupTrip] : mockHasResults ? [{ id: 'trip-1' }] : [],
    destination: { latitude: 10.1, longitude: 106, label: 'End' },
    origin: { latitude: 10, longitude: 106, label: 'Điểm D' },
    expanded: mockExpanded,
    resetSearch: mockReset,
    filter: 'all',
    setFilter: jest.fn(),
    requestedLabel: '01:30 · T3, 24 Th11 2026',
    fareEstimate: null,
    loading: false,
    error: null,
    refetch: jest.fn(),
    editSearch: jest.fn(),
    stops: { picker: undefined, request: jest.fn() },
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

it('pins the matched pickup separately from the passenger request', async () => {
  mockPickupTrip = {
    id: 'trip-1',
    nearestPickup: { label: 'Bến A', distanceKm: 0.45 },
    match: {
      plannedPickupTime: '2030-01-01T01:00:00Z',
      plannedDropoffTime: '2030-01-01T02:00:00Z',
      dropoffLatitude: 10.1,
      dropoffLongitude: 106,
      pickupLatitude: 10.004,
      pickupLongitude: 106,
    },
  };
  try {
    const screen = await render(<TripSearchResultsScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Xem chặng trên bản đồ' }));
    expect(
      screen.getByText('[["pickup",10.004,106],["dropoff",10.1,106],["requested-pickup",10,106]]'),
    ).toBeTruthy();
  } finally {
    mockPickupTrip = undefined;
  }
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

it('allows restoring defaults with expanded results visible', async () => {
  mockHasResults = true;
  mockExpanded = true;
  try {
    const view = await render(<TripSearchResultsScreen />);
    await fireEvent.press(view.getByText(/Trở về phạm vi mặc định/));
    expect(mockReset).toHaveBeenCalledTimes(1);
  } finally {
    mockExpanded = false;
    mockHasResults = false;
  }
});
