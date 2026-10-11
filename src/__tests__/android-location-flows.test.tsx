import { renderHook } from '@testing-library/react-native';
import { Platform } from 'react-native';
import { useForegroundLocation } from '../hooks/use-foreground-location.android';
const mockAcquire = jest.fn();
const mockRelease = jest.fn();
const mockPermission = jest.fn();
const mockSnapshot = { position: null, status: 'idle', errorMessage: null, canAskAgain: true };
jest.mock('@/lib/foreground-location.android', () => ({
  foregroundLocation: {
    subscribe: () => () => {},
    getSnapshot: () => mockSnapshot,
    acquire: (...args: unknown[]) => mockAcquire(...args),
    requestPosition: jest.fn(),
    requestPermission: () => mockPermission(),
  },
}));
beforeEach(() => {
  jest.clearAllMocks();
  mockAcquire.mockReturnValue(mockRelease);
  jest.replaceProperty(Platform, 'OS', 'android');
});
afterEach(() => jest.restoreAllMocks());
it('search asks permission on entry without tracking while its map is closed', async () => {
  await renderHook(() => useForegroundLocation({ enabled: false, requestOnEntry: true }));
  expect(mockPermission).toHaveBeenCalledTimes(1);
  expect(mockAcquire).not.toHaveBeenCalled();
});
it('maps acquire only while enabled and stop when screen loses focus', async () => {
  let enabled = true;
  const hook = await renderHook(() => useForegroundLocation({ enabled }));
  expect(mockAcquire).toHaveBeenCalledWith(false);
  enabled = false;
  await hook.rerender(undefined);
  expect(mockRelease).toHaveBeenCalledTimes(1);
});
it.each(['web', 'ios'] as const)('does not acquire or prompt on %s', async (os) => {
  jest.replaceProperty(Platform, 'OS', os);
  await renderHook(() => useForegroundLocation({ enabled: true, requestOnEntry: true }));
  expect(mockAcquire).not.toHaveBeenCalled();
  expect(mockPermission).not.toHaveBeenCalled();
});
