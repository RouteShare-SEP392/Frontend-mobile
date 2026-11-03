import { useCallback, useMemo, useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { MY_PUBLISHED_TRIPS_QUERY } from '@/graphql/queries/trip.queries';
import { WEEK_DAYS } from '@/lib/format-days';
import { buildOccurrences, type TimeRange } from '@/lib/recurring-trips';
import { useRecurringTripsStore } from '@/stores/use-recurring-trips-store';
import type { PublishedTrip } from '@/types/published-trip';

const OPEN_OR_ACTIVE = ['PUBLISHED', 'IN_PROGRESS'];

/** BR-13 applies to Open and Active trips only. */
export function busyRanges(trips: readonly PublishedTrip[] = []): TimeRange[] {
  return trips
    .filter((t) => OPEN_OR_ACTIVE.includes(t.status))
    .map((t) => ({
      departureIso: t.departureTime,
      arrivalIso: t.estimatedArrivalTime,
    }));
}

export function usePublishRecurrence(departureDate: Date, time: string, durationMs: number | null) {
  const [enabled, setEnabledState] = useState(false);
  const [days, setDays] = useState<string[]>([]);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [now, setNow] = useState(Date.now);
  const [createdCount, setCreatedCount] = useState(0);
  const addSeries = useRecurringTripsStore((s) => s.addSeries);
  const mockSeries = useRecurringTripsStore((s) => s.series);
  const { data, loading, error, refetch } = useQuery<{ myPublishedTrips: PublishedTrip[] }>(
    MY_PUBLISHED_TRIPS_QUERY,
    { skip: !enabled, fetchPolicy: 'cache-and-network' },
  );

  const occurrences = useMemo(() => {
    if (!enabled || durationMs === null) return [];
    const busy = [...busyRanges(data?.myPublishedTrips), ...mockSeries.flatMap((s) => s.trips)];
    return buildOccurrences(days, time, durationMs, busy, now);
  }, [enabled, durationMs, data, mockSeries, days, time, now]);

  const conflicts = occurrences.filter((o) => o.conflict);
  const planned = occurrences.filter((o) => !o.conflict);
  const unresolved = conflicts.filter((o) => !skipped.includes(o.dayKey));
  const checking = loading && !data;

  let blockReason: string | null = null;
  if (enabled) {
    if (days.length === 0) blockReason = 'Vui lòng chọn ít nhất 1 ngày trong tuần.';
    else if (checking) blockReason = 'Đang kiểm tra các chuyến đã đăng...';
    else if (error) blockReason = 'Chưa kiểm tra được chuyến trùng giờ. Vui lòng thử lại.';
    else if (occurrences.length > 0 && planned.length === 0)
      blockReason = 'Tất cả các ngày đều trùng chuyến khác. Vui lòng đổi giờ hoặc chọn ngày khác.';
    else if (unresolved.length > 0)
      blockReason = `Có ${unresolved.length} ngày trùng chuyến khác. Hãy bỏ qua các ngày này hoặc đổi giờ.`;
  }

  const setEnabled = useCallback(
    (value: boolean) => {
      setEnabledState(value);
      if (!value) return;
      setNow(Date.now());
      setDays((current) => (current.length ? current : [WEEK_DAYS[departureDate.getDay()]]));
    },
    [departureDate],
  );
  const toggleDay = useCallback((day: string) => {
    setDays((current) =>
      current.includes(day) ? current.filter((d) => d !== day) : [...current, day],
    );
  }, []);
  const skipConflicts = () => setSkipped(conflicts.map((o) => o.dayKey));
  const createSeries = (originLabel: string, destinationLabel: string) => {
    if (durationMs === null) return;
    addSeries({
      originLabel,
      destinationLabel,
      days,
      time,
      durationMs,
      skippedDayKeys: conflicts.map((o) => o.dayKey),
      trips: planned.map(({ dayKey, departureIso, arrivalIso }) => ({
        dayKey,
        departureIso,
        arrivalIso,
      })),
    });
    setCreatedCount(planned.length);
  };
  const reset = () => {
    setEnabledState(false);
    setDays([]);
    setSkipped([]);
    setCreatedCount(0);
  };

  return {
    enabled,
    setEnabled,
    days,
    toggleDay,
    occurrences,
    planned,
    conflicts,
    unresolved,
    checkFailed: !!error,
    retryCheck: () => void refetch().catch(() => {}),
    skipConflicts,
    blockReason,
    createSeries,
    createdCount,
    reset,
  };
}
