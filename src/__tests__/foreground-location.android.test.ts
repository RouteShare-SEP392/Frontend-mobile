import { AppState, type AppStateStatus } from 'react-native';
import * as Location from 'expo-location';
import { createForegroundLocationStore } from '../lib/foreground-location.android';

jest.mock('expo-location', () => ({
  Accuracy: { High: 4 },
  getForegroundPermissionsAsync: jest.fn(),
  requestForegroundPermissionsAsync: jest.fn(),
  hasServicesEnabledAsync: jest.fn(),
  watchPositionAsync: jest.fn(),
}));
let stateChanged: (state: AppStateStatus) => void;
let fix: (location: Location.LocationObject) => void;
let remove: jest.Mock;
const permission = { status: 'granted', canAskAgain: true };
const sample = {
  coords: { latitude: 10.8, longitude: 106.7, accuracy: 5 },
  timestamp: 100,
} as Location.LocationObject;
const settle = async () => {
  for (let i = 0; i < 12; i++) await Promise.resolve();
};
let release: (() => void)[];
beforeEach(() => {
  jest.clearAllMocks();
  release = [];
  remove = jest.fn();
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_event, listener) => {
    stateChanged = listener;
    return { remove: jest.fn() };
  });
  Object.defineProperty(AppState, 'currentState', { configurable: true, value: 'active' });
  (Location.getForegroundPermissionsAsync as jest.Mock).mockResolvedValue(permission);
  (Location.requestForegroundPermissionsAsync as jest.Mock).mockResolvedValue(permission);
  (Location.hasServicesEnabledAsync as jest.Mock).mockResolvedValue(true);
  (Location.watchPositionAsync as jest.Mock).mockImplementation(async (_options, callback) => {
    fix = callback;
    return { remove };
  });
});
afterEach(() => {
  release.forEach((close) => close());
  jest.restoreAllMocks();
  jest.useRealTimers();
});
it('shares one watcher across maps and removes it on final release', async () => {
  const store = createForegroundLocationStore();
  release.push(store.acquire(false), store.acquire(false));
  await settle();
  expect(Location.watchPositionAsync).toHaveBeenCalledTimes(1);
  fix(sample);
  expect(store.getSnapshot().position?.latitude).toBe(10.8);
  release[0]();
  expect(remove).not.toHaveBeenCalled();
  release[1]();
  expect(remove).toHaveBeenCalledTimes(1);
});
it('search requests permission once and denial preserves manual picking', async () => {
  (Location.getForegroundPermissionsAsync as jest.Mock).mockResolvedValue({
    status: 'undetermined',
    canAskAgain: true,
  });
  (Location.requestForegroundPermissionsAsync as jest.Mock).mockResolvedValue({
    status: 'denied',
    canAskAgain: true,
  });
  const store = createForegroundLocationStore();
  release.push(store.acquire(true));
  await settle();
  expect(Location.requestForegroundPermissionsAsync).toHaveBeenCalledTimes(1);
  expect(store.getSnapshot().status).toBe('denied');
  expect(Location.watchPositionAsync).not.toHaveBeenCalled();
  release.push(store.acquire(true));
  await settle();
  expect(Location.requestForegroundPermissionsAsync).toHaveBeenCalledTimes(1);
});
it('does not prompt in publishing until explicit request', async () => {
  (Location.getForegroundPermissionsAsync as jest.Mock).mockResolvedValue({
    status: 'undetermined',
    canAskAgain: true,
  });
  const store = createForegroundLocationStore();
  release.push(store.acquire(false));
  await settle();
  expect(Location.requestForegroundPermissionsAsync).not.toHaveBeenCalled();
  await store.request();
  expect(Location.requestForegroundPermissionsAsync).toHaveBeenCalledTimes(1);
});
it('stops in background, ignores stale fixes and resumes after permission recheck', async () => {
  const store = createForegroundLocationStore();
  release.push(store.acquire(false));
  await settle();
  const oldFix = fix;
  stateChanged('background');
  expect(remove).toHaveBeenCalledTimes(1);
  oldFix(sample);
  expect(store.getSnapshot().position).toBeNull();
  stateChanged('active');
  await settle();
  expect(Location.watchPositionAsync).toHaveBeenCalledTimes(2);
});
it('removes watcher resolving after map unmount', async () => {
  let resolve!: (value: { remove: jest.Mock }) => void;
  (Location.watchPositionAsync as jest.Mock).mockImplementation(
    () =>
      new Promise((r) => {
        resolve = r;
      }),
  );
  const store = createForegroundLocationStore();
  release.push(store.acquire(false));
  await settle();
  release[0]();
  resolve({ remove });
  await settle();
  expect(remove).toHaveBeenCalledTimes(1);
});
it('reports disabled GPS without a false position', async () => {
  (Location.hasServicesEnabledAsync as jest.Mock).mockResolvedValue(false);
  const store = createForegroundLocationStore();
  release.push(store.acquire(false));
  await settle();
  expect(store.getSnapshot().status).toBe('disabled');
  expect(store.getSnapshot().position).toBeNull();
});
it('permanent denial never prompts and offers settings', async () => {
  (Location.getForegroundPermissionsAsync as jest.Mock).mockResolvedValue({
    status: 'denied',
    canAskAgain: false,
  });
  const store = createForegroundLocationStore();
  release.push(store.acquire(true));
  await settle();
  expect(Location.requestForegroundPermissionsAsync).not.toHaveBeenCalled();
  expect(store.getSnapshot().canAskAgain).toBe(false);
});
it('ignores invalid coordinates and times out without first fix, then recovers on a valid fix', async () => {
  jest.useFakeTimers();
  const store = createForegroundLocationStore();
  release.push(store.acquire(false));
  await settle();
  fix({ ...sample, coords: { ...sample.coords, latitude: NaN } });
  expect(store.getSnapshot().position).toBeNull();
  jest.advanceTimersByTime(15000);
  expect(store.getSnapshot().status).toBe('error');
  fix(sample);
  expect(store.getSnapshot().status).toBe('tracking');
});
it('masks location failures and supports retry', async () => {
  (Location.watchPositionAsync as jest.Mock).mockRejectedValueOnce(new Error('native internals'));
  const store = createForegroundLocationStore();
  release.push(store.acquire(false));
  await settle();
  expect(store.getSnapshot().errorMessage).not.toContain('native internals');
  await store.request();
  expect(Location.watchPositionAsync).toHaveBeenCalledTimes(2);
});

it('search entry checks current app state and requests permission without starting a watcher', async () => {
  Object.defineProperty(AppState, 'currentState', { configurable: true, value: null });
  const store = createForegroundLocationStore();
  Object.defineProperty(AppState, 'currentState', { configurable: true, value: 'active' });
  (Location.getForegroundPermissionsAsync as jest.Mock).mockResolvedValue({
    status: 'undetermined',
    canAskAgain: true,
  });
  await store.requestPermission();
  expect(Location.requestForegroundPermissionsAsync).toHaveBeenCalledTimes(1);
  expect(Location.watchPositionAsync).not.toHaveBeenCalled();
});

it('does not carry a cancelled search permission request into a later publishing map', async () => {
  (Location.getForegroundPermissionsAsync as jest.Mock).mockResolvedValue({
    status: 'undetermined',
    canAskAgain: true,
  });
  const store = createForegroundLocationStore();
  await store.requestPermission(() => false);
  release.push(store.acquire(false));
  await settle();
  expect(Location.requestForegroundPermissionsAsync).not.toHaveBeenCalled();
});
