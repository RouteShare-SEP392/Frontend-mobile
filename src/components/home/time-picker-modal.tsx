import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, Modal } from 'react-native';
import { X, Minus, Plus, Check } from 'lucide-react-native';
import { Clock } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';
import { Button } from '@/components/ui/button';

interface TimePickerModalProps {
  visible: boolean;
  /** "HH:MM" 24h. */
  value: string;
  onConfirm: (time: string) => void;
  onClose: () => void;
}

function parseTime(value: string): { hour: number; minute: number } {
  const [h, m] = value ? value.split(':').map(Number) : [7, 0];
  return { hour: h || 0, minute: m || 0 };
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

/** Simple hour/minute stepper — no native dependency, so it works on web too. */
export const TimePickerModal = React.memo(function TimePickerModal({
  visible,
  value,
  onConfirm,
  onClose,
}: TimePickerModalProps) {
  const [hour, setHour] = useState(() => parseTime(value).hour);
  const [minute, setMinute] = useState(() => parseTime(value).minute);

  useEffect(() => {
    if (!visible) return;
    const timeoutId = setTimeout(() => {
      const parsed = parseTime(value);
      setHour(parsed.hour);
      setMinute(parsed.minute);
    }, 0);
    return () => clearTimeout(timeoutId);
  }, [visible, value]);

  if (!visible) return null;

  const adjustHour = (delta: number) => setHour((h) => (h + delta + 24) % 24);
  const adjustMinute = (delta: number) => setMinute((m) => (m + delta + 60) % 60);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 bg-ink/50 justify-center items-center px-8">
        <View className="bg-surface rounded-3xl p-5 w-full max-w-xs shadow-2xl">
          <View className="flex-row items-center justify-between pb-3 border-b border-neutral-100 mb-4">
            <View className="flex-row items-center">
              <Icon icon={Clock} size="md" tone="primary" />
              <Text className="text-base font-bold text-ink ml-2">Chọn giờ đón</Text>
            </View>
            <Pressable
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-surface-muted items-center justify-center active:bg-neutral-200"
              accessibilityRole="button"
              accessibilityLabel="Đóng"
            >
              <Icon icon={X} size="sm" tone="muted" />
            </Pressable>
          </View>

          <View className="flex-row items-center justify-center mb-5">
            {/* Hour */}
            <View className="items-center">
              <Pressable
                onPress={() => adjustHour(1)}
                className="w-9 h-9 rounded-full bg-surface-muted items-center justify-center active:bg-neutral-200"
                accessibilityRole="button"
                accessibilityLabel="Tăng giờ"
              >
                <Icon icon={Plus} size="sm" tone="ink" />
              </Pressable>
              <Text className="text-3xl font-bold text-ink my-2 w-14 text-center">{pad(hour)}</Text>
              <Pressable
                onPress={() => adjustHour(-1)}
                className="w-9 h-9 rounded-full bg-surface-muted items-center justify-center active:bg-neutral-200"
                accessibilityRole="button"
                accessibilityLabel="Giảm giờ"
              >
                <Icon icon={Minus} size="sm" tone="ink" />
              </Pressable>
            </View>

            <Text className="text-3xl font-bold text-ink mx-2">:</Text>

            {/* Minute (5-minute steps) */}
            <View className="items-center">
              <Pressable
                onPress={() => adjustMinute(5)}
                className="w-9 h-9 rounded-full bg-surface-muted items-center justify-center active:bg-neutral-200"
                accessibilityRole="button"
                accessibilityLabel="Tăng phút"
              >
                <Icon icon={Plus} size="sm" tone="ink" />
              </Pressable>
              <Text className="text-3xl font-bold text-ink my-2 w-14 text-center">
                {pad(minute)}
              </Text>
              <Pressable
                onPress={() => adjustMinute(-5)}
                className="w-9 h-9 rounded-full bg-surface-muted items-center justify-center active:bg-neutral-200"
                accessibilityRole="button"
                accessibilityLabel="Giảm phút"
              >
                <Icon icon={Minus} size="sm" tone="ink" />
              </Pressable>
            </View>
          </View>

          <Button
            leftIcon={Check}
            fullWidth
            size="lg"
            onPress={() => onConfirm(`${pad(hour)}:${pad(minute)}`)}
          >
            Xác nhận giờ đón
          </Button>
        </View>
      </View>
    </Modal>
  );
});
