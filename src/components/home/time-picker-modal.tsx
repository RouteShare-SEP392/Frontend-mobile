import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Modal } from 'react-native';
import { Clock, X, Minus, Plus, Check } from 'lucide-react-native';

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

  // A RN <Modal visible={false}> still mounts and re-renders its subtree —
  // bail out (after the hooks above, per rules-of-hooks) so closed modals
  // don't re-render on every unrelated re-render of the parent screen.
  if (!visible) return null;

  const adjustHour = (delta: number) => setHour((h) => (h + delta + 24) % 24);
  const adjustMinute = (delta: number) => setMinute((m) => (m + delta + 60) % 60);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 bg-black/50 justify-center items-center px-8">
        <View className="bg-white rounded-3xl p-5 w-full max-w-xs shadow-2xl">
          <View className="flex-row items-center justify-between pb-3 border-b border-gray-100 mb-4">
            <View className="flex-row items-center">
              <Clock size={18} color="#059669" />
              <Text className="text-base font-bold text-gray-900 ml-2">Chọn giờ đón</Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center"
              accessibilityRole="button"
              accessibilityLabel="Đóng"
            >
              <X size={16} color="#4b5563" />
            </TouchableOpacity>
          </View>

          <View className="flex-row items-center justify-center mb-5">
            {/* Hour */}
            <View className="items-center">
              <TouchableOpacity
                onPress={() => adjustHour(1)}
                className="w-9 h-9 rounded-full bg-gray-100 items-center justify-center"
                accessibilityRole="button"
                accessibilityLabel="Tăng giờ"
              >
                <Plus size={16} color="#374151" />
              </TouchableOpacity>
              <Text className="text-3xl font-bold text-gray-900 my-2 w-14 text-center">
                {pad(hour)}
              </Text>
              <TouchableOpacity
                onPress={() => adjustHour(-1)}
                className="w-9 h-9 rounded-full bg-gray-100 items-center justify-center"
                accessibilityRole="button"
                accessibilityLabel="Giảm giờ"
              >
                <Minus size={16} color="#374151" />
              </TouchableOpacity>
            </View>

            <Text className="text-3xl font-bold text-gray-900 mx-2">:</Text>

            {/* Minute (5-minute steps) */}
            <View className="items-center">
              <TouchableOpacity
                onPress={() => adjustMinute(5)}
                className="w-9 h-9 rounded-full bg-gray-100 items-center justify-center"
                accessibilityRole="button"
                accessibilityLabel="Tăng phút"
              >
                <Plus size={16} color="#374151" />
              </TouchableOpacity>
              <Text className="text-3xl font-bold text-gray-900 my-2 w-14 text-center">
                {pad(minute)}
              </Text>
              <TouchableOpacity
                onPress={() => adjustMinute(-5)}
                className="w-9 h-9 rounded-full bg-gray-100 items-center justify-center"
                accessibilityRole="button"
                accessibilityLabel="Giảm phút"
              >
                <Minus size={16} color="#374151" />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => onConfirm(`${pad(hour)}:${pad(minute)}`)}
            activeOpacity={0.8}
            className="bg-emerald-600 py-3.5 rounded-2xl items-center justify-center shadow-md shadow-emerald-600/20 flex-row"
          >
            <Check size={18} color="#ffffff" />
            <Text className="text-white font-bold text-sm ml-1.5">Xác nhận giờ đón</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
});
