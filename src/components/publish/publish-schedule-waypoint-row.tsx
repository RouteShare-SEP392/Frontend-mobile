import { TimePickerModal } from '@/components/home/time-picker-modal';
import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { BottomSheetTextInput } from '@gorhom/bottom-sheet';
import { Clock } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';
import { formatVietnamTimestamp } from '@/lib/publish-trip-schedule';
import { colors } from '@/theme/colors';
import {
  formatStopDate,
  formatStopTimeInput,
  stopDepartureFields,
  stopDepartureIso,
  stopDepartureWindow,
} from '@/lib/stop-departure-input';
import {
  publishScheduleStyles as styles,
  stopDepartureStyles as inputStyles,
} from './publish-schedule.styles';
interface Props {
  hideLabel?: boolean;
  id: string;
  label: string;
  index: number;
  arrivalIso: string;
  departureIso: string;
  valueIso?: string;
  maxStopWaitMinutes: number;
  error?: string;
  disabled: boolean;
  onDepartureChange: (id: string, iso: string | undefined) => void;
}
export function PublishScheduleWaypointRow({
  id,
  hideLabel,
  label,
  index,
  arrivalIso,
  departureIso,
  valueIso,
  maxStopWaitMinutes,
  error,
  disabled,
  onDepartureChange,
}: Props) {
  const [timeOpen, setTimeOpen] = useState(false);
  const source = valueIso ?? departureIso;
  const [draft, setDraft] = useState(() => ({
    source,
    ...stopDepartureFields(source),
    date: stopDepartureFields(source).date || stopDepartureFields(arrivalIso).date,
  }));
  const fields = draft.source === source ? draft : stopDepartureFields(source);
  const { time } = fields;
  const date = fields.date || stopDepartureFields(arrivalIso).date;
  const window = stopDepartureWindow(arrivalIso, maxStopWaitMinutes);
  const immediate = valueIso === undefined;
  const [editing, setEditing] = useState(false);
  const expanded = editing || !immediate || !!error;
  const candidate = valueIso;
  const candidateMs = candidate ? Date.parse(candidate) : NaN;
  const inputError = immediate
    ? undefined
    : !Number.isFinite(candidateMs)
      ? 'Nhập giờ hợp lệ theo định dạng HH:mm.'
      : candidateMs < Date.parse(arrivalIso) ||
          candidateMs > Date.parse(arrivalIso) + maxStopWaitMinutes * 60000
        ? `Giờ xuất phát phải từ ${window.minLabel} đến ${window.maxLabel}.`
        : undefined;
  const message = inputError ?? error;
  const change = (nextTime: string, nextDate: string) => {
    const iso = stopDepartureIso(nextDate, nextTime) ?? '';
    setDraft({ source: iso, time: nextTime, date: nextDate });
    // Empty string deliberately makes the existing schedule invalid; never retain an old valid time.
    onDepartureChange(id, iso);
  };
  return (
    <View
      cssInterop={false}
      style={[styles.card, hideLabel && { paddingHorizontal: 12, paddingVertical: 6, gap: 4 }]}
    >
      {!hideLabel && (
        <Text cssInterop={false} style={styles.label}>
          {index + 1}. {label}
        </Text>
      )}
      <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
        <Icon icon={Clock} size="sm" tone="primary" />
        <Text cssInterop={false} style={styles.hint}>
          Đến dự kiến: <Text style={styles.label}>{formatVietnamTimestamp(arrivalIso)}</Text>
        </Text>
      </View>
      {!expanded ? (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
          }}
        >
          <Text style={styles.hint}>Rời ngay khi đến</Text>
          <Pressable
            accessibilityRole="button"
            disabled={disabled}
            onPress={() => setEditing(true)}
            style={{ minHeight: 44, justifyContent: 'center' }}
          >
            <Text style={inputStyles.dayText}>Chọn giờ rời</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <Text cssInterop={false} style={styles.label}>
            Giờ rời điểm dừng
          </Text>
          <View cssInterop={false} style={inputStyles.fields}>
            <View
              cssInterop={false}
              style={[
                inputStyles.timeBox,
                message && inputStyles.invalid,
                disabled && styles.disabled,
              ]}
            >
              <Icon icon={Clock} size="md" tone={message ? 'danger' : 'primary'} />
              <BottomSheetTextInput
                accessibilityLabel={`Giờ xuất phát từ điểm dừng ${index + 1}`}
                accessibilityHint="Nhập giờ và phút, ví dụ 19:00"
                value={time}
                placeholder="HH:mm"
                placeholderTextColor={colors.textSubtle}
                keyboardType="number-pad"
                maxLength={5}
                editable={!disabled}
                selectTextOnFocus
                onChangeText={(text) => change(formatStopTimeInput(text), date)}
                style={inputStyles.time}
              />
            </View>
            <Text cssInterop={false} style={inputStyles.date}>
              {formatStopDate(date)}
            </Text>
          </View>
          {(window.dates.length > 1 || !window.dates.includes(date)) && (
            <View cssInterop={false} style={inputStyles.dates}>
              {window.dates.map((day) => (
                <Pressable
                  key={day}
                  cssInterop={false}
                  accessibilityRole="button"
                  accessibilityLabel={`Ngày xuất phát ${formatStopDate(day)}`}
                  accessibilityState={{ selected: day === date, disabled }}
                  disabled={disabled}
                  onPress={() => change(time, day)}
                  style={[inputStyles.day, day === date && inputStyles.selectedDay]}
                >
                  <Text cssInterop={false} style={inputStyles.dayText}>
                    {formatStopDate(day)}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}
          <Text cssInterop={false} style={styles.hint}>
            Giờ rời hợp lệ:{' '}
            {window.dates.length === 1 ? window.minLabel.slice(0, 5) : window.minLabel} –{' '}
            {window.dates.length === 1 ? window.maxLabel.slice(0, 5) : window.maxLabel}
          </Text>
          <Pressable
            cssInterop={false}
            accessibilityRole="button"
            disabled={disabled}
            accessibilityLabel={`Rời ngay khi đến điểm dừng ${index + 1}`}
            accessibilityState={{ selected: immediate, disabled }}
            onPress={() => {
              const fields = stopDepartureFields(arrivalIso);
              setDraft({ source: arrivalIso, ...fields });
              setEditing(false);
              onDepartureChange(id, undefined);
            }}
            style={inputStyles.immediate}
          >
            <Text cssInterop={false} style={inputStyles.dayText}>
              {immediate ? '✓ Rời ngay khi đến' : 'Rời ngay khi đến'}
            </Text>
          </Pressable>
        </>
      )}
      {message && (
        <Text cssInterop={false} accessibilityRole="alert" style={styles.error}>
          {message}
        </Text>
      )}
    </View>
  );
}
