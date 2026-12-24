import { WalkingIcon } from '@/components/common/walking-icon';
import { colors } from '@/theme/colors';
import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Car, Bike, ChevronRight, TriangleAlert } from 'lucide-react-native';
import { moneyLabel } from '@/lib/fare-breakdown';
import { displayRating } from '@/lib/review-rules';
import { formatVietnamTimeHm, formatVietnamDisplayDate, vietnamDayKey } from '@/lib/trip-calendar';
import { getOptionTiming } from '@/lib/meeting-stop-options';
import { passageKey } from '@/lib/grouped-options';
import type { TripResult } from '@/types/trip-result';
const duration = (s: number) => {
  const m = Math.ceil(s / 60);
  return m < 60
    ? m + ' phút'
    : Math.floor(m / 60) + ' giờ' + (m % 60 ? ' ' + (m % 60) + ' phút' : '');
};
const distance = (m: number) =>
  m < 1000 ? m + ' m' : (m / 1000).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' km';
const green = colors.primary;
function timing(o: TripResult, now: number) {
  const m = o.match!;
  const a = o.pickupWalk?.seconds ?? (o.nearestPickup.distanceKm < 0.005 ? 0 : undefined);
  const b =
    o.dropoffWalk?.seconds ?? ((o.dropoffAccessDistanceKm ?? Infinity) < 0.005 ? 0 : undefined);
  return {
    a,
    b,
    ...getOptionTiming(
      Date.parse(m.plannedPickupTime),
      Date.parse(m.plannedDropoffTime),
      a,
      b,
      now,
    ),
  };
}
type Open = (id: string, option: TripResult) => void;
function TripOptionRow({
  o,
  now,
  onOpen,
  onPreview,
  focusedKey,
  recommended,
  day,
}: {
  o: TripResult;
  now: number;
  onOpen: Open;
  onPreview?: (option: TripResult) => void;
  focusedKey?: string;
  recommended: boolean;
  day: string;
}) {
  const m = o.match!,
    t = timing(o, now);
  const Vehicle = o.vehicleType === 'MOTORBIKE' ? Bike : Car;
  const clock = (iso: string) =>
    formatVietnamTimeHm(iso) +
    (vietnamDayKey(iso) === day ? '' : ' · ' + formatVietnamDisplayDate(iso));
  const risk = t.state === 'late' || t.state === 'tight' || t.state === 'expired';
  const legs = [
    {
      seconds: t.accessMinutes == null ? undefined : t.accessMinutes * 60,
      Icon: WalkingIcon,
      meters: o.pickupWalk?.meters,
      name: 'Tự di chuyển đến điểm đón',
    },
    { seconds: t.rideMinutes * 60, Icon: Vehicle, meters: undefined, name: 'Đi xe' },
    {
      seconds: t.exitMinutes == null ? undefined : t.exitMinutes * 60,
      Icon: WalkingIcon,
      meters: o.dropoffWalk?.meters,
      name: 'Từ điểm trả đến đích',
    },
  ].filter((l) => l.seconds !== 0);
  const focused = focusedKey === optionKey(o);
  return (
    <View className="relative border-t border-border bg-transparent">
      {focused && (
        <View
          pointerEvents="none"
          className="absolute rounded-full bg-primary"
          style={{ left: -10, top: 12, bottom: 12, width: 3 }}
        />
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: focused }}
        accessibilityHint="Xem lộ trình trên bản đồ"
        disabled={t.state === 'expired'}
        onPress={() => onPreview?.(o)}
        className="pt-3 gap-2 active:opacity-70"
      >
        <View className="flex-row flex-wrap items-center justify-between gap-1">
          <Text
            className={focused ? 'text-xl font-bold text-primary' : 'text-xl font-bold text-ink'}
          >
            {t.displayMinutes != null ? duration(t.displayMinutes * 60) : 'Chưa rõ tổng thời gian'}
          </Text>
          <Text className="font-bold text-primary">
            {o.fareEstimate ? moneyLabel(o.fareEstimate.payable) : 'Chưa có giá'}
          </Text>
        </View>
        <View className="flex-row items-center flex-wrap gap-2">
          {t.total != null && !risk && (
            <Text className="font-semibold text-ink shrink">
              {clock(new Date(t.displayStart!).toISOString())} →{' '}
              {clock(new Date(t.displayEnd!).toISOString())}
            </Text>
          )}
          {recommended && (
            <Text className="text-xs font-semibold text-primary rounded-lg bg-emerald-50 px-2 py-1">
              Đề xuất
            </Text>
          )}
        </View>
        {t.warning && (
          <View className="flex-row gap-2 rounded-lg bg-amber-50 p-2 items-center">
            <TriangleAlert size={16} color={colors.warningStrong} />
            <Text accessibilityLiveRegion="polite" className="flex-1 font-semibold text-amber-900">
              {t.warning}
            </Text>
          </View>
        )}
        <View className="flex-row flex-wrap gap-2 items-center">
          {legs.map(({ seconds, Icon, meters, name }, i) => (
            <View key={name} className="flex-row items-center gap-1">
              {i > 0 && <ChevronRight size={14} color={colors.textSecondary} />}
              <Icon size={17} color={green} />
              <Text
                accessibilityLabel={name + ' ' + (seconds == null ? 'chưa rõ' : duration(seconds))}
                className="text-xs text-ink"
              >
                {meters != null ? distance(meters) + ' · ' : ''}
                {seconds == null ? 'Chưa rõ' : duration(seconds)}
              </Text>
            </View>
          ))}
        </View>
        {[
          [m.plannedPickupTime, 'Đón', o.nearestPickup.label],
          [m.plannedDropoffTime, 'Trả', o.meetingDropoff || 'Điểm trả trên tuyến'],
        ].map(([iso, label, place], i) => (
          <View key={label} className="flex-row gap-2 items-start">
            <Text style={{ color: i ? colors.dangerStrong : green }} className="font-bold">
              {formatVietnamTimeHm(iso)}
            </Text>
            <Text className="flex-1 text-ink">
              <Text className="text-muted">{label} · </Text>
              {place}
              {vietnamDayKey(iso) !== day ? ' · ' + formatVietnamDisplayDate(iso) : ''}
            </Text>
          </View>
        ))}
      </Pressable>
      <View className="flex-row flex-wrap items-center justify-between">
        <Text className="text-xs text-muted">Còn {o.availableSeats} chỗ</Text>
        {t.state !== 'expired' && (
          <Pressable
            accessibilityRole="button"
            className="min-h-11 justify-center px-2"
            onPress={() => onOpen(o.id, o)}
          >
            <Text className="text-primary text-sm font-semibold">
              {o.fareEstimate ? 'Xem chặng ›' : 'Kiểm tra giá ›'}
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}
export const optionKey = (o: TripResult) => o.id + passageKey(o.match!);
export function recommendedOption(rows: TripResult[], now: number) {
  return [...rows]
    .sort((a, b) => (a.suggestionRank ?? 0) - (b.suggestionRank ?? 0))
    .find((o) => {
      const t = timing(o, now);
      return o.suggestionRank !== Infinity && t.state === 'ready' && t.total != null;
    });
}
export function TripOptionGroup({
  trip,
  expanded,
  toggle,
  now,
  onOpen,
  onPreview,
  focusedKey,
}: {
  trip: TripResult;
  expanded: boolean;
  toggle: () => void;
  now: number;
  onOpen: Open;
  onPreview?: (option: TripResult) => void;
  focusedKey?: string;
}) {
  const rows = trip.options!,
    day = vietnamDayKey(rows[0].match!.plannedPickupTime);
  const rating = displayRating(trip.driver.rating, trip.driver.reviewCount);
  const best = recommendedOption(rows, now);

  return (
    <View className="px-4 pt-3 bg-surface rounded-2xl border border-border mb-2">
      <Text className="font-bold text-ink text-base">
        {trip.driver.name}
        {rating ? '   ★ ' + rating + ' (' + trip.driver.reviewCount + ')' : ''}
      </Text>
      <Text className="text-muted text-sm mt-1 mb-3">
        {[
          trip.driver.vehicleName,
          formatVietnamDisplayDate(rows[0].match!.plannedPickupTime),
          'Theo điểm dừng',
        ]
          .filter(Boolean)
          .join(' · ')}
      </Text>
      {trip.missingOption && (
        <Text accessibilityRole="alert" className="text-danger pb-2">
          Cần kiểm tra lại điểm hẹn đã chọn. Vui lòng chọn lại.
        </Text>
      )}
      {(expanded ? rows : rows.slice(0, 1)).map((o) => (
        <TripOptionRow
          key={passageKey(o.match!)}
          o={o}
          day={day}
          now={now}
          onOpen={onOpen}
          onPreview={onPreview}
          focusedKey={focusedKey}
          recommended={o === best}
        />
      ))}
      {rows.length > 1 && (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          onPress={toggle}
          className="min-h-12 justify-center items-center border-t border-border"
        >
          <Text className="text-primary font-semibold">
            {expanded ? 'Thu gọn' : 'Xem thêm ' + (rows.length - 1) + ' phương án'}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
