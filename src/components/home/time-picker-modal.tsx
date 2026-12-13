import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, Line, Text as SvgText } from 'react-native-svg';
import { ChevronDown } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import { Button } from '@/components/ui/button';
import { colors } from '@/theme/colors';

interface TimePickerModalProps {
  visible: boolean;
  value: string;
  onConfirm: (time: string) => void;
  onClose: () => void;
}

const center = 140;
const outer = 111;
const inner = 72;
const pad = (value: number) => String(value).padStart(2, '0');

function dialPoint(value: number, count: number, radius: number) {
  const angle = (value / count) * Math.PI * 2;
  return { x: center + radius * Math.sin(angle), y: center - radius * Math.cos(angle) };
}

function TimePickerDraft({ value, onConfirm, onClose }: Omit<TimePickerModalProps, 'visible'>) {
  const validTime = /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value) ? value : '07:00';
  const [initialHour, initialMinute] = validTime.split(':').map(Number);
  const [hour, setHour] = useState(initialHour);
  const [minute, setMinute] = useState(initialMinute);
  const [field, setField] = useState<'hour' | 'minute'>('hour');
  const { width, height, fontScale } = useWindowDimensions();
  const size = Math.min(280, width - 72, Math.max(168, height - 290));
  const selectingHour = field === 'hour';
  const selected = selectingHour ? hour : minute;
  const hand = selectingHour
    ? dialPoint(hour, 12, hour === 0 || hour > 12 ? inner : outer)
    : dialPoint(minute, 60, outer);
  const values = Array.from({ length: selectingHour ? 24 : 12 }, (_, index) =>
    selectingHour ? index : index * 5,
  );

  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
      className="flex-1 bg-ink/50"
      keyboardShouldPersistTaps="handled"
    >
      <View
        className="mx-5 my-6 self-center rounded-3xl bg-surface p-4"
        style={{ width: Math.min(width - 40, 380) }}
      >
        <Text accessibilityRole="header" className="mb-3 text-center text-lg font-bold text-ink">
          Chọn giờ
        </Text>
        <View className="flex-row items-center justify-center gap-2">
          {(['hour', 'minute'] as const).map((part, index) => {
            const isHour = part === 'hour';
            const active = field === part;
            const label = isHour ? 'Giờ' : 'Phút';
            const number = isHour ? hour : minute;
            const limit = isHour ? 24 : 60;
            const setNumber = isHour ? setHour : setMinute;
            return (
              <React.Fragment key={part}>
                {index === 1 && <Text className="text-3xl font-bold text-ink">:</Text>}
                <Pressable
                  onPress={() => setField(part)}
                  accessibilityRole="adjustable"
                  accessibilityLabel={label}
                  accessibilityState={{ selected: active }}
                  accessibilityValue={{ min: 0, max: limit - 1, now: number }}
                  accessibilityActions={[
                    { name: 'increment' },
                    { name: 'decrement' },
                    { name: 'activate' },
                  ]}
                  onAccessibilityAction={({ nativeEvent }) => {
                    if (nativeEvent.actionName === 'activate') setField(part);
                    else
                      setNumber(
                        (current) =>
                          (current + (nativeEvent.actionName === 'increment' ? 1 : -1) + limit) %
                          limit,
                      );
                  }}
                  className={`min-h-14 flex-1 items-center justify-center rounded-2xl px-2 py-2 ${active ? 'bg-brand-700' : 'bg-surface-muted'}`}
                >
                  <Text
                    className={`text-4xl font-bold tabular-nums ${active ? 'text-on-primary' : 'text-ink'}`}
                  >
                    {pad(number)}
                  </Text>
                </Pressable>
              </React.Fragment>
            );
          })}
        </View>
        <Pressable
          accessible={false}
          testID="time-picker-dial"
          className="my-4 self-center"
          style={{ width: size, height: size }}
          onPress={({ nativeEvent }) => {
            const x = (nativeEvent.locationX / size) * 280 - center;
            const y = (nativeEvent.locationY / size) * 280 - center;
            const radius = Math.hypot(x, y);
            if (radius < 30 || radius > center) return;
            const turn = (Math.atan2(x, -y) / (2 * Math.PI) + 1) % 1;
            if (selectingHour) {
              const index = Math.round(turn * 12) % 12;
              setHour(radius < (inner + outer) / 2 ? (index === 0 ? 0 : index + 12) : index || 12);
              setField('minute');
            } else {
              setMinute(Math.round(turn * 60) % 60);
            }
          }}
        >
          <View pointerEvents="none">
            <Svg width={size} height={size} viewBox="0 0 280 280">
              <Circle cx={center} cy={center} r={center} fill={colors.surfaceMuted} />
              <Line
                x1={center}
                y1={center}
                x2={hand.x}
                y2={hand.y}
                stroke={colors.primary}
                strokeWidth={2}
              />
              <Circle cx={center} cy={center} r={4} fill={colors.primary} />
              <Circle cx={hand.x} cy={hand.y} r={17} fill={colors.primary} />
              {values.map((number) => {
                const radius = selectingHour && (number === 0 || number > 12) ? inner : outer;
                const point = dialPoint(number, selectingHour ? 12 : 60, radius);
                return (
                  <SvgText
                    key={number}
                    x={point.x}
                    y={point.y + 5}
                    fontSize={Math.min(20, 15 * fontScale)}
                    textAnchor="middle"
                    fill={number === selected ? colors.white : colors.text}
                  >
                    {pad(number)}
                  </SvgText>
                );
              })}
            </Svg>
          </View>
        </Pressable>
        <View className="flex-row flex-wrap gap-2">
          <View className="min-w-24 flex-1">
            <Button variant="outline" fullWidth onPress={onClose}>
              Hủy
            </Button>
          </View>
          <View className="min-w-24 flex-1">
            <Button fullWidth onPress={() => onConfirm(`${pad(hour)}:${pad(minute)}`)}>
              Xác nhận
            </Button>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

export function TimePickerModal({ visible, value, onConfirm, onClose }: TimePickerModalProps) {
  if (!visible) return null;
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <TimePickerDraft key={value} value={value} onConfirm={onConfirm} onClose={onClose} />
    </Modal>
  );
}

export function TimePickerTrigger({
  value,
  label,
  disabled,
  onPress,
}: {
  value: string;
  label: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityValue={{ text: value }}
      disabled={disabled}
      onPress={onPress}
      className="min-h-12 flex-row items-center justify-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5"
    >
      <Text className="text-xl font-bold tabular-nums text-ink">{value || 'HH:mm'}</Text>
      <Icon icon={ChevronDown} size="sm" tone="primary" />
    </Pressable>
  );
}
