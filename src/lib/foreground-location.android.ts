import * as Location from 'expo-location';
import { AppState, type AppStateStatus } from 'react-native';

export interface UserPosition {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  timestamp: number;
}
export interface LocationSnapshot {
  position: UserPosition | null;
  status: 'idle' | 'locating' | 'tracking' | 'denied' | 'disabled' | 'error';
  errorMessage: string | null;
  canAskAgain: boolean;
}
export function createForegroundLocationStore() {
  let snapshot: LocationSnapshot = {
    position: null,
    status: 'idle',
    errorMessage: null,
    canAskAgain: true,
  };
  const listeners = new Set<() => void>();
  let clients = 0;
  let active = AppState.currentState === 'active';
  let epoch = 0;
  let watcher: Location.LocationSubscription | null = null;
  let lifecycle: { remove: () => void } | null = null;
  let pending: Promise<void> | null = null;
  let firstFixTimer: ReturnType<typeof setTimeout> | null = null;
  let wantsPermission = false;
  let prompted = false;
  let permissionPending: Promise<Location.LocationPermissionResponse> | null = null;
  const readPermission = (ask: boolean, explicit = false, current: () => boolean = () => true) => {
    wantsPermission ||= ask;
    if (permissionPending) return permissionPending;
    const work = (async () => {
      let permission = await Location.getForegroundPermissionsAsync();
      if (
        AppState.currentState !== 'background' &&
        AppState.currentState !== 'inactive' &&
        current() &&
        permission.status !== 'granted' &&
        wantsPermission &&
        permission.canAskAgain &&
        (!prompted || explicit)
      ) {
        prompted = true;
        permission = await Location.requestForegroundPermissionsAsync();
      }
      return permission;
    })();
    permissionPending = work;
    void work.then(
      () => {
        if (permissionPending === work) {
          permissionPending = null;
          wantsPermission = false;
        }
      },
      () => {
        if (permissionPending === work) {
          permissionPending = null;
          wantsPermission = false;
        }
      },
    );
    return work;
  };
  const emit = (changes: Partial<LocationSnapshot>) => {
    snapshot = { ...snapshot, ...changes };
    listeners.forEach((listener) => listener());
  };
  const clearTimer = () => {
    if (firstFixTimer) clearTimeout(firstFixTimer);
    firstFixTimer = null;
  };
  const stop = () => {
    epoch++;
    watcher?.remove();
    watcher = null;
    pending = null;
    clearTimer();
    emit({ position: null, status: 'idle', errorMessage: null });
  };
  function start(ask: boolean, explicit = false): Promise<void> {
    wantsPermission ||= ask;
    if (!clients || !active) return Promise.resolve();
    if (pending) return pending;
    if (watcher && snapshot.position) return Promise.resolve();
    if (watcher) {
      watcher.remove();
      watcher = null;
      clearTimer();
    }
    const session = ++epoch;
    const live = () => session === epoch && clients > 0 && active;
    emit({ status: 'locating', errorMessage: null });
    const work = (async () => {
      try {
        const permission = await readPermission(wantsPermission, explicit, live);
        if (!live()) return;
        if (permission.status !== 'granted') {
          emit({
            position: null,
            status: 'denied',
            canAskAgain: permission.canAskAgain,
            errorMessage: permission.canAskAgain
              ? 'Chưa cấp quyền vị trí. Bạn vẫn có thể chọn địa chỉ thủ công.'
              : 'Quyền vị trí đã bị từ chối. Mở cài đặt ứng dụng để cấp quyền.',
          });
          return;
        }
        if (!(await Location.hasServicesEnabledAsync())) {
          if (live())
            emit({
              position: null,
              status: 'disabled',
              errorMessage: 'Định vị điện thoại đang tắt. Hãy bật GPS rồi thử lại.',
            });
          return;
        }
        if (!live()) return;
        emit({ canAskAgain: true });
        firstFixTimer = setTimeout(() => {
          if (live() && !snapshot.position)
            emit({
              status: 'error',
              errorMessage: 'Chưa lấy được vị trí. Hãy kiểm tra GPS và thử lại.',
            });
        }, 15000);
        const subscription = await Location.watchPositionAsync(
          { accuracy: Location.Accuracy.High, timeInterval: 3000, distanceInterval: 5 },
          (location) => {
            if (!live()) return;
            const { latitude, longitude, accuracy } = location.coords;
            if (
              !Number.isFinite(latitude) ||
              !Number.isFinite(longitude) ||
              Math.abs(latitude) > 90 ||
              Math.abs(longitude) > 180
            )
              return;
            clearTimer();
            emit({
              position: { latitude, longitude, accuracy, timestamp: location.timestamp },
              status: 'tracking',
              errorMessage: null,
            });
          },
          () => {
            if (live()) {
              clearTimer();
              emit({
                position: null,
                status: 'error',
                errorMessage: 'Không cập nhật được vị trí. Kiểm tra GPS rồi thử lại.',
              });
            }
          },
        );
        if (!live()) subscription.remove();
        else watcher = subscription;
      } catch {
        if (live()) {
          clearTimer();
          emit({
            position: null,
            status: 'error',
            errorMessage: 'Không lấy được vị trí. Kiểm tra quyền và GPS rồi thử lại.',
          });
        }
      }
    })();
    pending = work;
    void work.finally(() => {
      if (pending === work) pending = null;
    });
    return work;
  }
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };
  return {
    getSnapshot: () => snapshot,
    subscribe,
    acquire(requestOnEntry: boolean) {
      clients++;
      if (!lifecycle) {
        active = AppState.currentState === 'active';
        lifecycle = AppState.addEventListener('change', (state: AppStateStatus) => {
          active = state === 'active';
          if (active) void start(false);
          else stop();
        });
      }
      void start(requestOnEntry);
      let released = false;
      return () => {
        if (released) return;
        released = true;
        clients--;
        if (!clients) {
          stop();
          lifecycle?.remove();
          lifecycle = null;
          wantsPermission = false;
        }
      };
    },
    async requestPermission(current: () => boolean = () => true): Promise<void> {
      try {
        await readPermission(true, false, current);
      } catch {
        if (current())
          emit({
            status: 'error',
            errorMessage: 'Không kiểm tra được quyền vị trí. Vui lòng thử lại.',
          });
      }
    },
    request: () => start(true, true),
    async requestPosition(): Promise<UserPosition | null> {
      await start(true, true);
      if (snapshot.position || snapshot.status !== 'locating') return snapshot.position;
      return new Promise((resolve) => {
        const removeListener = subscribe(() => {
          if (snapshot.position || snapshot.status !== 'locating') {
            removeListener();
            resolve(snapshot.position);
          }
        });
      });
    },
  };
}
export const foregroundLocation = createForegroundLocationStore();
