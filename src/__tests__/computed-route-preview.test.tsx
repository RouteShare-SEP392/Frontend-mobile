import { renderHook } from '@testing-library/react-native';
import { useQuery } from '@apollo/client/react';
import { useComputedRoute } from '../hooks/use-computed-route';
import { mapPerfMark, mapPerfStart } from '../utils/map-perf-log';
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
