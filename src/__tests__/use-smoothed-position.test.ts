import { act, renderHook } from '@testing-library/react-native';
import { lerpBearing, useSmoothedPosition } from '@/hooks/use-smoothed-position';

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

it('turns along the shorter arc', () => {
  expect(lerpBearing(350, 10, 0.5)).toBeCloseTo(0);
  expect(lerpBearing(10, 350, 0.5)).toBeCloseTo(0);
  expect(lerpBearing(90, 180, 0.5)).toBeCloseTo(135);
});

it('shows the first fix at once, then glides to the next one', async () => {
  const start = { latitude: 10.8, longitude: 106.7, bearing: 0 };
  const next = { latitude: 10.8009, longitude: 106.7, bearing: 90 }; // ~100 m north
  const { result, rerender } = await renderHook(
    ({ p }: { p: typeof start }) => useSmoothedPosition(p, 1000),
    { initialProps: { p: start } },
  );
  expect(result.current).toEqual(start);

  await rerender({ p: next });
  await act(async () => {
    jest.advanceTimersByTime(400);
  });
  const mid = result.current!;
  expect(mid.latitude).toBeGreaterThan(start.latitude);
  expect(mid.latitude).toBeLessThan(next.latitude);
  expect(mid.bearing).toBeGreaterThan(0);
  expect(mid.bearing).toBeLessThan(90);

  await act(async () => {
    jest.advanceTimersByTime(1000);
  });
  expect(result.current).toEqual(next);
});

it('snaps instead of sliding across a large jump', async () => {
  const start = { latitude: 10.8, longitude: 106.7 };
  const far = { latitude: 10.9, longitude: 106.7 }; // ~11 km
  const { result, rerender } = await renderHook(
    ({ p }: { p: typeof start }) => useSmoothedPosition(p, 1000),
    { initialProps: { p: start } },
  );
  await rerender({ p: far });
  expect(result.current).toMatchObject(far);
});
