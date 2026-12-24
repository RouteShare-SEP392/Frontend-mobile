import { ItineraryTimeline } from '@/components/common/itinerary-timeline';
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { orderedTripStops, type ScheduledTripStop } from '@/lib/stored-trip-itinerary';
import { colors } from '@/theme/colors';
function addressWithoutStopName(name?: string | null, address?: string | null): string {
  const title = name?.trim();
  const fullAddress = address?.trim() ?? '';
  if (!title) return fullAddress;
  const lowerAddress = fullAddress.toLocaleLowerCase('vi-VN');
  const lowerTitle = title.toLocaleLowerCase('vi-VN');
  if (lowerAddress === lowerTitle) return '';
  if (!lowerAddress.startsWith(lowerTitle)) return fullAddress;
  const suffix = fullAddress.slice(title.length);
  return /^\s*[,·–—-]/u.test(suffix) ? suffix.replace(/^\s*[,·–—-]+\s*/u, '') : fullAddress;
}
export function TripItinerary({
  stops,
  title = 'Lộ trình đã đăng',
  history,
  embedded = false,
}: {
  stops: ScheduledTripStop[];
  title?: string;
  history?: {
    start?: string | null;
    end?: string | null;
    departure?: string | null;
    arrival?: string | null;
  };
  embedded?: boolean;
}) {
  const ordered = orderedTripStops(stops);
  return (
    <View cssInterop={false} style={embedded ? { gap: 12 } : styles.card}>
      {!embedded && (
        <Text cssInterop={false} style={styles.title}>
          {title}
        </Text>
      )}
      {ordered.length === 0 && (
        <Text cssInterop={false} style={styles.hint}>
          Không có điểm dừng đã lên lịch trên chặng này.
        </Text>
      )}
      <ItineraryTimeline
        collapsible={!!history}
        points={ordered.map((stop) => {
          const area = addressWithoutStopName(stop.stopName, stop.stopAddress);
          const origin = stop.stopType === 'ORIGIN',
            last = stop.stopType === 'DESTINATION';
          return {
            label: [stop.stopName?.trim(), area].filter(Boolean).join(', ') || 'Chưa có địa chỉ',
            departureIso: origin
              ? (history?.start ?? stop.plannedDepartureTime ?? history?.departure)
              : stop.plannedDepartureTime,
            arrivalIso: last
              ? (history?.end ?? stop.plannedArrivalTime ?? history?.arrival)
              : stop.plannedArrivalTime,
            hint:
              history && (origin || last)
                ? origin
                  ? history.start
                    ? 'Đã xuất phát'
                    : 'Dự kiến'
                  : history.end
                    ? 'Kết thúc'
                    : 'Dự kiến'
                : undefined,
          };
        })}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  card: {
    padding: 16,
    gap: 14,
    borderRadius: 16,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
  },
  title: { color: colors.text, fontSize: 15, fontWeight: '700' },
  hint: { color: colors.textSecondary, fontSize: 11 },
});
