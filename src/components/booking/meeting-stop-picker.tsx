import { usePickupClock } from '@/hooks/use-pickup-clock';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Check, MapPin, X } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { suggestions, stopTime, accessLabel } from '@/lib/meeting-stop-options';
import type { BookingPreviewApi, BookingStopOption } from '@/types/booking-api';

export function MeetingStopPicker({
  initiallyExpanded = false,
  preview,
  onApply,
  onClose,
  busy,
  error,
}: {
  preview: Pick<
    BookingPreviewApi,
    'stopOptions' | 'meetingStopSuggestionLimit' | 'pickupStopId' | 'dropoffStopId'
  >;
  onApply: (option: BookingStopOption) => void;
  onClose: () => void;
  initiallyExpanded?: boolean;
  busy?: boolean;
  error?: string;
}) {
  const now = usePickupClock();
  const options = (preview.stopOptions ?? []).filter((o) => Date.parse(o.plannedPickupTime) > now);
  const [pickup, setPickup] = useState(preview.pickupStopId ?? undefined);
  const [dropoff, setDropoff] = useState(preview.dropoffStopId ?? undefined);
  const [first, setFirst] = useState<'pickup' | 'dropoff'>();
  const [expanded, setExpanded] = useState({
    pickup: initiallyExpanded,
    dropoff: initiallyExpanded,
  });
  const pair = options.find((o) => o.pickupStopId === pickup && o.dropoffStopId === dropoff);
  function section(side: 'pickup' | 'dropoff') {
    const isPickup = side === 'pickup';
    const other = isPickup ? dropoff : pickup;
    const current = isPickup ? pickup : dropoff;
    const field = isPickup ? 'pickupStopId' : 'dropoffStopId';
    const opposite = isPickup ? 'dropoffStopId' : 'pickupStopId';
    const compatible = options.filter((o) => o[opposite] === other);
    const rows = first && first !== side && other ? compatible : [...compatible, ...options];
    const ids = rows.map((o) => o[field]);
    const n = preview.meetingStopSuggestionLimit ?? ids.length;
    const shown = suggestions(ids, current, n, expanded[side]);
    return (
      <View className="mb-4">
        <View className="flex-row items-center gap-2 mb-2">
          <MapPin size={18} color={isPickup ? colors.primary : colors.danger} />
          <Text className="font-bold text-ink text-base">{isPickup ? 'Điểm đón' : 'Điểm trả'}</Text>
        </View>
        {shown.map((id) => {
          const option =
            compatible.find((o) => o[field] === id) ?? rows.find((o) => o[field] === id)!;
          const selected = id === current;
          const late =
            isPickup &&
            option.pickupAccessSeconds != null &&
            now + option.pickupAccessSeconds * 1000 > Date.parse(option.plannedPickupTime);
          return (
            <Pressable
              key={id}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              disabled={busy}
              onPress={() => {
                setFirst(side);
                if (isPickup) setPickup(id);
                else setDropoff(id);
                if (!compatible.some((o) => o[field] === id)) {
                  if (isPickup) setDropoff(undefined);
                  else setPickup(undefined);
                }
              }}
              className={
                selected
                  ? 'mb-2 rounded-2xl border border-primary bg-emerald-50 px-3 py-3'
                  : 'mb-2 rounded-2xl border border-border px-3 py-3'
              }
            >
              <View className="flex-row items-start gap-2">
                <Text className="flex-1 font-semibold text-ink">
                  {isPickup ? option.pickupMeetingLabel : option.dropoffMeetingLabel}
                </Text>
                {selected && <Check size={19} color={colors.primary} />}
              </View>
              <View className="flex-row flex-wrap gap-2 mt-1">
                <Text className="text-primary font-semibold">
                  {stopTime(isPickup ? option.plannedPickupTime : option.plannedDropoffTime, now)}
                </Text>
                {isPickup && option.pickupAccessSeconds != null && id === ids[0] && !late && (
                  <Text className="text-xs font-semibold text-primary">Đề xuất</Text>
                )}
              </View>
              <Text className={late ? 'mt-1 text-amber-900' : 'mt-1 text-muted'}>
                {isPickup
                  ? accessLabel(option.pickupAccessSeconds, now, option.plannedPickupTime)
                  : accessLabel(option.dropoffAccessSeconds, now)}
              </Text>
            </Pressable>
          );
        })}
        {new Set(ids).size > n && (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: expanded[side] }}
            className="min-h-11 justify-center"
            onPress={() => setExpanded({ ...expanded, [side]: !expanded[side] })}
          >
            <Text className="font-semibold text-primary">
              {expanded[side] ? 'Thu gọn' : 'Xem tất cả điểm hợp lệ'}
            </Text>
          </Pressable>
        )}
      </View>
    );
  }
  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <SafeAreaView className="flex-1 bg-surface">
        <View className="flex-row items-center pl-5 pr-2 py-2">
          <Text className="flex-1 text-lg font-bold text-ink">Chọn điểm hẹn</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Đóng"
            onPress={onClose}
            className="h-12 w-12 items-center justify-center"
          >
            <X color={colors.text} />
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 16 }}>
          {section('pickup')}
          {section('dropoff')}
        </ScrollView>
        <View className="border-t border-border px-5 pb-3">
          <View className="flex-row flex-wrap items-center justify-between gap-x-2">
            <Text accessibilityLiveRegion="polite" className="text-muted py-2 shrink">
              {!options.length
                ? 'Đã qua giờ đón'
                : pair
                  ? pair.availableSeatsOnSegment + ' chỗ trống'
                  : !pickup || !options.some((o) => o.pickupStopId === pickup)
                    ? 'Chọn lại điểm đón'
                    : 'Chọn lại điểm trả'}
            </Text>
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              className="min-h-11 justify-center"
              onPress={() => {
                setFirst(undefined);
                setPickup(undefined);
                setDropoff(undefined);
              }}
            >
              <Text className="text-primary font-semibold">Chọn lại cả hai</Text>
            </Pressable>
          </View>
          {!!error && (
            <Text accessibilityRole="alert" className="text-danger pb-2">
              {error}
            </Text>
          )}
          <Pressable
            accessibilityRole="button"
            className="min-h-12 rounded-xl bg-primary justify-center items-center p-3"
            style={{ opacity: !pair || busy ? 0.5 : 1 }}
            disabled={!pair || busy}
            onPress={() => pair && onApply(pair)}
          >
            <Text className="text-on-primary font-bold">
              {busy ? 'Đang cập nhật…' : 'Áp dụng và xem giá'}
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </Modal>
  );
}
