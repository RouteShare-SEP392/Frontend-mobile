type Snapshot<T> = { data?: T; error?: Error; loading: boolean; stale: boolean };
const listeners = new Set<(tripId: string) => void>();
export function invalidateTrip(id: string) {
  listeners.forEach((listener) => listener(id));
}

export function searchSession<T>(
  read: () => Promise<T>,
  ids: (data: T) => string[],
  publish: (state: Snapshot<T>) => void = () => {},
) {
  let state: Snapshot<T> = { loading: true, stale: false };
  let last = -Infinity,
    disposed = false,
    version = 0;
  let runningVersion = 0;
  let pending: Promise<void> | undefined;
  function invalidate(id: string) {
    if (state.data && ids(state.data).includes(id)) {
      version++;
      last = -Infinity;
      state = { ...state, stale: true };
      publish(state);
    }
  }
  function refresh(now: number, force = false): Promise<void> {
    if (disposed) return Promise.resolve();
    listeners.add(invalidate);
    if (pending) {
      if (state.stale && version !== runningVersion) return pending.then(() => refresh(now));
      return pending;
    }
    runningVersion = version;
    if (!force && now >= last && now - last < 60000) return Promise.resolve();
    const start = version;
    state = { ...state, loading: true };
    publish(state);
    pending = read()
      .then((data) => {
        if (disposed || version !== start) return;
        state = { data, loading: false, stale: false };
        last = now;
      })
      .catch((error) => {
        if (!disposed) state = { ...state, error, loading: false, stale: !!state.data };
      })
      .finally(() => {
        pending = undefined;
        if (!disposed) {
          if (start !== version) state = { ...state, loading: false, stale: true };
          publish(state);
        }
      });
    return pending;
  }
  return {
    refresh,
    snapshot: () => state,
    dispose() {
      disposed = true;
      listeners.delete(invalidate);
    },
  };
}
