import React from 'react';
import { renderHook, render } from '@testing-library/react-native';
import { RouteMap } from '@/components/map/route-map.shared';
import { useQuery } from '@apollo/client/react';
import { useComputedRoute } from '../hooks/use-computed-route';
import { mapPerfMark, mapPerfStart } from '../utils/map-perf-log';
import type { GoongMapProps } from '@/components/map/goong-map.types';
const mockRenderedMap = jest.fn<void, [GoongMapProps]>();
jest.mock('@/components/map/goong-interactive-map', () => ({
  GoongInteractiveMap: (props: GoongMapProps) => {
    mockRenderedMap(props);
    return null;
  },
}));
jest.mock('@apollo/client/react', () => ({
  useQuery: jest.fn(() => ({ data: undefined, loading: false, error: undefined })),
}));
jest.mock('../utils/map-perf-log', () => ({
  mapPerfMark: jest.fn(),
  mapPerfStart: jest.fn(),
  mapPerfEnd: jest.fn(),
}));
const origin = { latitude: 10.7735, longitude: 106.6942, label: 'Điểm đón' };
const destination = { latitude: 10.8753, longitude: 106.8006, label: 'Điểm đến' };
beforeEach(() => jest.clearAllMocks());
it('does not mount a map or request directions before endpoints are selected', async () => {
  await render(<RouteMap />);
  expect(mockRenderedMap).not.toHaveBeenCalled();
  expect(useQuery).not.toHaveBeenCalled();
});
it('does not request or log routing when preview receives the wizard route', async () => {
  await renderHook(() => useComputedRoute(origin, destination, false));
  expect(useQuery).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ skip: true }));
  expect(mapPerfStart).not.toHaveBeenCalled();
  expect(mapPerfMark).not.toHaveBeenCalled();
});
it('keeps diagnostic request metadata free of GPS coordinates', async () => {
  await renderHook(() => useComputedRoute(origin, destination));
  expect(mapPerfMark).toHaveBeenCalled();
  const log = JSON.stringify((mapPerfMark as jest.Mock).mock.calls);
  expect(log).not.toContain('10.7735');
  expect(log).not.toContain('106.8006');
});
it('preserves selected endpoint coordinates when a road route is snapped elsewhere', async () => {
  await render(
    React.createElement(RouteMap, {
      origin,
      destination,
      allowFullscreen: false,
      route: {
        polyline: [
          { latitude: 10.774, longitude: 106.695 },
          { latitude: 10.875, longitude: 106.8 },
        ],
        distanceMeters: 15000,
        durationSeconds: 1800,
      },
    }),
  );
  const markers = mockRenderedMap.mock.calls.at(-1)![0].markers!;
  expect(markers[0]).toEqual(
    expect.objectContaining({ latitude: origin.latitude, longitude: origin.longitude }),
  );
  expect(markers.at(-1)).toEqual(
    expect.objectContaining({ latitude: destination.latitude, longitude: destination.longitude }),
  );
  expect(useQuery).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ skip: true }));
});

it('uses shared itinerary markers in publishing without changing coordinates or requesting directions', async () => {
  await render(
    <RouteMap
      origin={origin}
      destination={destination}
      itineraryMarkers
      allowFullscreen={false}
      waypointMarkers={[
        {
          id: 'rest',
          latitude: 10.8,
          longitude: 106.7,
          color: '#d97706',
          role: 'waypoint',
          label: '1',
        },
      ]}
      route={{ polyline: [origin, destination], distanceMeters: 10000, durationSeconds: 1800 }}
    />,
  );
  const markers = mockRenderedMap.mock.calls.at(-1)![0].markers!;
  expect(markers.map((m) => m.variant)).toEqual(['itinerary', 'itinerary', 'itinerary']);
  expect(markers[0]).toMatchObject({
    role: 'origin',
    latitude: origin.latitude,
    longitude: origin.longitude,
  });
  expect(markers[1]).toMatchObject({ role: 'waypoint', label: '1' });
  expect(markers[2]).toMatchObject({
    role: 'destination',
    latitude: destination.latitude,
    longitude: destination.longitude,
  });
  expect(useQuery).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ skip: true }));
});
