import { getMetroEmbedBaseUrl } from '@/utils/metro-host';

const timers = new Map<string, number>();
const FLUSH_INTERVAL_MS = 1000;
const MAX_BUFFER = 200;

type PerfEntry = {
  t: string;
  kind: 'start' | 'end' | 'mark';
  label: string;
  ms?: number;
  extra?: Record<string, unknown>;
};

let buffer: PerfEntry[] = [];
let flushTimer: ReturnType<typeof setTimeout> | null = null;

/**
 * Dev-only: batch entries to Metro (`/__map-perf-log`), which appends them to
 * `.logs/map-perf.log`. Never pass GPS coordinates, tokens or PII in `extra`.
 */
function flush(): void {
  flushTimer = null;
  if (buffer.length === 0) return;
  const entries = buffer;
  buffer = [];
  void fetch(`${getMetroEmbedBaseUrl()}/__map-perf-log`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(entries),
  }).catch(() => {
    /* Metro unavailable: console output still exists. */
  });
}

function record(entry: Omit<PerfEntry, 't'>): void {
  buffer.push({ t: new Date().toISOString(), ...entry });
  if (buffer.length > MAX_BUFFER) buffer = buffer.slice(-MAX_BUFFER);
  if (!flushTimer) flushTimer = setTimeout(flush, FLUSH_INTERVAL_MS);
}

export function mapPerfStart(label: string): void {
  if (!__DEV__) return;
  timers.set(label, Date.now());
  console.log(`[MapPerf] ▶ ${label}`);
  record({ kind: 'start', label });
}

export function mapPerfEnd(label: string, extra?: Record<string, unknown>): void {
  if (!__DEV__) return;
  const started = timers.get(label);
  const ms = started != null ? Date.now() - started : undefined;
  timers.delete(label);
  const suffix = extra ? ` ${JSON.stringify(extra)}` : '';
  console.log(`[MapPerf] ✓ ${label}${ms != null ? ` — ${ms}ms` : ''}${suffix}`);
  record({ kind: 'end', label, ms, extra });
}

export function mapPerfMark(label: string, extra?: Record<string, unknown>): void {
  if (!__DEV__) return;
  const suffix = extra ? ` ${JSON.stringify(extra)}` : '';
  console.log(`[MapPerf] • ${label}${suffix}`);
  record({ kind: 'mark', label, extra });
}

/** Drop abandoned development timing samples on unmount/retry. */
export function mapPerfCancel(label: string): void {
  timers.delete(label);
}
