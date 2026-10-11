import React, { useCallback, useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { Calendar, Clock } from 'lucide-react-native';
import { DatePickerModal } from '@/components/home/date-picker-modal';
import { TimePickerModal } from '@/components/home/time-picker-modal';
import { formatVietnamTimestamp } from '@/lib/publish-trip-schedule';
import { StopDeparturePicker } from './stop-departure-picker';
import type { usePublishTrip } from '@/hooks/use-publish-trip';
import { colors } from '@/theme/colors';
interface Props {
  wizard: ReturnType<typeof usePublishTrip>;
}
interface RowProps {
  id: string;
  label: string;
  index: number;
  arrivalIso: string;
  departureIso: string;
  error?: string;
  disabled: boolean;
  onEdit: (id: string) => void;
}
function ScheduleWaypointRow({
  id,
  label,
  index,
  arrivalIso,
  departureIso,
  error,
  disabled,
  onEdit,
}: RowProps) {
  const edit = useCallback(() => onEdit(id), [onEdit, id]);
  return (
    <View cssInterop={false} style={styles.card}>
      <Text cssInterop={false} style={styles.label}>
        {index + 1}. {label}
      </Text>
      <Text cssInterop={false} style={styles.hint}>
        Đến dự kiến: {formatVietnamTimestamp(arrivalIso)}
      </Text>
      <Pressable
        cssInterop={false}
        disabled={disabled}
        accessibilityLabel={`Chọn giờ rời điểm dừng ${index + 1}`}
        onPress={edit}
        style={styles.control}
      >
        <Clock size={18} color={colors.primary} />
        <Text cssInterop={false} style={styles.label}>
          Rời lúc: {formatVietnamTimestamp(departureIso)}
        </Text>
      </Pressable>
      {error && (
        <Text cssInterop={false} accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      )}
    </View>
  );
}
export function PublishScheduleStep({ wizard: w }: Props) {
  const [dateOpen, setDateOpen] = useState(false),
    [timeOpen, setTimeOpen] = useState(false),
    [calendar, setCalendar] = useState(w.departureDate),
    [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedIndex = w.waypoints.findIndex((p) => p.id === selectedId),
    selectedWaypoint = w.waypoints[selectedIndex],
    selectedStop = w.schedule.stops[selectedIndex + 1];
  const confirmDeparture = useCallback(
    (valueIso?: string) => {
      if (selectedId) w.setWaypointDeparture(selectedId, valueIso);
      setSelectedId(null);
    },
    [selectedId, w],
  );
  const busy = w.isSubmitting;
  return (
    <View cssInterop={false} style={styles.root}>
      <Text cssInterop={false} style={styles.title}>
        4. Lịch trình & xác nhận
      </Text>
      <Text cssInterop={false} style={styles.hint}>
        Giờ hiển thị theo Việt Nam. Giờ đến là dự kiến; giờ rời điểm nghỉ do bạn chọn.
      </Text>
      <View cssInterop={false} style={styles.card}>
        <Pressable
          cssInterop={false}
          disabled={busy}
          accessibilityLabel="Chọn ngày khởi hành"
          onPress={() => {
            setCalendar(w.departureDate);
            setDateOpen(true);
          }}
          style={styles.control}
        >
          <Calendar size={18} color={colors.primary} />
          <Text cssInterop={false} style={styles.label}>
            Ngày đi: {w.departureDate.toLocaleDateString('vi-VN')}
          </Text>
        </Pressable>
        <Pressable
          cssInterop={false}
          disabled={busy}
          accessibilityLabel="Chọn giờ khởi hành"
          onPress={() => setTimeOpen(true)}
          style={styles.control}
        >
          <Clock size={18} color={colors.primary} />
          <Text cssInterop={false} style={styles.label}>
            Giờ xuất phát: {w.departureTimeStr}
          </Text>
        </Pressable>
      </View>
      {w.waypoints.map((point, index) => {
        const stop = w.schedule.stops[index + 1];
        return stop ? (
          <ScheduleWaypointRow
            key={point.id}
            id={point.id}
            label={point.location.label}
            index={index}
            arrivalIso={stop.arrivalIso}
            departureIso={stop.departureIso}
            error={w.schedule.waypointErrors[index]}
            disabled={busy}
            onEdit={setSelectedId}
          />
        ) : null;
      })}
      {w.schedule.estimatedArrivalIso && (
        <Text cssInterop={false} style={styles.label}>
          Đến điểm cuối dự kiến: {formatVietnamTimestamp(w.schedule.estimatedArrivalIso)}
        </Text>
      )}
      <TextInput
        cssInterop={false}
        editable={!busy}
        accessibilityLabel="Ghi chú cho hành khách"
        multiline
        value={w.driverNotes}
        onChangeText={w.setDriverNotes}
        placeholder="Ghi chú cho hành khách (tùy chọn)"
        placeholderTextColor={colors.textSubtle}
        style={styles.input}
      />
      <View cssInterop={false} style={styles.card}>
        <Text cssInterop={false} style={styles.label}>
          {w.origin?.label} → {w.destination?.label}
        </Text>
        <Text cssInterop={false} style={styles.hint}>
          {w.seatsOffered} ghế trống · {w.waypoints.length} điểm nghỉ
        </Text>
        <Text cssInterop={false} style={styles.label}>
          Chi phí san sẻ dự kiến: {w.estimatedFareTotal.toLocaleString('vi-VN')} đ
        </Text>
      </View>
      {w.settingsError && (
        <Text cssInterop={false} style={styles.error}>
          {w.settingsError}
        </Text>
      )}
      <View cssInterop={false} style={styles.actions}>
        <Pressable
          cssInterop={false}
          disabled={busy}
          onPress={() => w.setCurrentStep(3)}
          style={styles.back}
        >
          <Text cssInterop={false} style={styles.label}>
            Quay lại
          </Text>
        </Pressable>
        <Pressable
          cssInterop={false}
          accessibilityLabel="Đăng chuyến đi"
          disabled={busy || !w.settingsReady || !w.schedule.isValid}
          onPress={w.handleSubmitTrip}
          style={[
            styles.submit,
            (busy || !w.settingsReady || !w.schedule.isValid) && styles.disabled,
          ]}
        >
          {busy ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text cssInterop={false} style={styles.buttonText}>
              Đăng chuyến đi
            </Text>
          )}
        </Pressable>
      </View>
      <DatePickerModal
        visible={dateOpen}
        selectedDate={w.departureDate}
        calendarViewDate={calendar}
        onPrevMonth={() =>
          setCalendar((date) => new Date(date.getFullYear(), date.getMonth() - 1, 1))
        }
        onNextMonth={() =>
          setCalendar((date) => new Date(date.getFullYear(), date.getMonth() + 1, 1))
        }
        onSelectDay={(date) => {
          w.setDepartureDate(date);
          setDateOpen(false);
        }}
        onClose={() => setDateOpen(false)}
      />
      <TimePickerModal
        visible={timeOpen}
        value={w.departureTimeStr}
        onConfirm={(time) => {
          w.setDepartureTimeStr(time);
          setTimeOpen(false);
        }}
        onClose={() => setTimeOpen(false)}
      />
      {selectedWaypoint && selectedStop && (
        <StopDeparturePicker
          visible
          arrivalIso={selectedStop.arrivalIso}
          maxStopWaitMinutes={w.maxStopWaitMinutes}
          valueIso={selectedWaypoint.departureIso}
          onConfirm={confirmDeparture}
          onClose={() => setSelectedId(null)}
        />
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  root: { gap: 12, paddingBottom: 24 },
  title: { fontSize: 18, fontWeight: '700', color: colors.text },
  label: { fontSize: 13, fontWeight: '600', color: colors.text },
  hint: { fontSize: 12, color: colors.textSecondary },
  card: { gap: 8, backgroundColor: colors.white, padding: 16, borderRadius: 16 },
  control: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 8,
    backgroundColor: colors.surfaceMuted,
    borderRadius: 12,
  },
  input: {
    minHeight: 80,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.white,
    color: colors.text,
  },
  error: { fontSize: 12, color: colors.danger },
  actions: { flexDirection: 'row', gap: 8 },
  back: {
    minHeight: 44,
    padding: 12,
    justifyContent: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: 12,
  },
  submit: {
    flex: 1,
    minHeight: 44,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderRadius: 12,
  },
  disabled: { opacity: 0.4 },
  buttonText: { color: colors.white, fontWeight: '700' },
});
