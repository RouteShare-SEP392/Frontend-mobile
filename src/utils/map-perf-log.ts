const timers = new Map<string, number>();

/** Dev-only map/route timing logs — visible in Metro console. */
export function mapPerfStart(label: string): void {
  if (!__DEV__) return;
  timers.set(label, Date.now());
  console.log(`[MapPerf] ▶ ${label}`);
}

export function mapPerfEnd(label: string, extra?: Record<string, unknown>): void {
  if (!__DEV__) return;
  const started = timers.get(label);
  const ms = started != null ? Date.now() - started : null;
  timers.delete(label);
  const suffix = extra ? ` ${JSON.stringify(extra)}` : '';
  console.log(`[MapPerf] ✓ ${label}${ms != null ? ` — ${ms}ms` : ''}${suffix}`);
}

export function mapPerfMark(label: string, extra?: Record<string, unknown>): void {
  if (!__DEV__) return;
  const suffix = extra ? ` ${JSON.stringify(extra)}` : '';
  console.log(`[MapPerf] • ${label}${suffix}`);
}

/** Drop abandoned development timing samples on unmount/retry. */
export function mapPerfCancel(label: string): void {
  timers.delete(label);
}
