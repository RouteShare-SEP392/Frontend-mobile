import React from 'react';
import { Modal, Pressable, Text, TextInput, View } from 'react-native';
import { Check, X } from 'lucide-react-native';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Clock } from '@/components/ui/solid-icons';
import { ALL_DAYS } from '@/lib/format-days';
import { colors } from '@/theme/colors';

interface FixedScheduleModalProps {
  visible: boolean;
  editing: boolean;
  title: string;
  onChangeTitle: (value: string) => void;
  time: string;
  onOpenTimePicker: () => void;
  selectedDays: string[];
  onToggleDay: (day: string) => void;
  onSave: () => void;
  onClose: () => void;
}

export function FixedScheduleModal({
  visible,
  editing,
  title,
  onChangeTitle,
  time,
  onOpenTimePicker,
  selectedDays,
  onToggleDay,
  onSave,
  onClose,
}: FixedScheduleModalProps) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 bg-ink/50 justify-end">
        <Pressable onPress={onClose} className="flex-1" accessibilityLabel="Đóng" />

        <View className="bg-surface rounded-t-3xl p-5 pb-8 shadow-2xl border-t border-border">
          <View className="flex-row items-center justify-between pb-3 border-b border-border mb-4">
            <Text className="text-base font-bold text-ink">
              {editing ? 'Sửa lịch trình' : 'Thêm lịch trình mới'}
            </Text>
            <Pressable
              onPress={onClose}
              className="w-11 h-11 rounded-full bg-surface-muted items-center justify-center"
              accessibilityRole="button"
              accessibilityLabel="Đóng"
            >
              <Icon icon={X} size="sm" tone="muted" />
            </Pressable>
          </View>

          <Text className="text-[10px] uppercase font-bold text-muted tracking-wider mb-1.5">
            Tên lịch trình
          </Text>
          <TextInput
            value={title}
            onChangeText={onChangeTitle}
            placeholder="VD: Sáng đi học / đi làm"
            placeholderTextColor={colors.textSubtle}
            className="bg-surface-muted border border-border rounded-2xl px-3.5 py-3 text-sm font-semibold text-ink mb-4"
          />

          <Text className="text-[10px] uppercase font-bold text-muted tracking-wider mb-1.5">
            Giờ khởi hành
          </Text>
          <Pressable
            onPress={onOpenTimePicker}
            accessibilityRole="button"
            accessibilityLabel="Chọn giờ khởi hành"
            className="flex-row items-center bg-surface-muted border border-border rounded-2xl px-3.5 py-3 mb-4 min-h-11"
          >
            <Icon icon={Clock} size="sm" tone="primary" />
            <Text className="text-sm font-bold text-ink ml-2">{time}</Text>
          </Pressable>

          <Text className="text-[10px] uppercase font-bold text-muted tracking-wider mb-1.5">
            Ngày lặp lại
          </Text>
          <View className="flex-row justify-between mb-2">
            {ALL_DAYS.map((day) => {
              const isSelected = selectedDays.includes(day);
              return (
                <Pressable
                  key={day}
                  onPress={() => onToggleDay(day)}
                  className={`w-10 h-10 rounded-full items-center justify-center ${
                    isSelected ? 'bg-primary' : 'bg-surface-muted'
                  }`}
                  accessibilityRole="button"
                  accessibilityLabel={day}
                >
                  <Text
                    className={`text-xs font-bold ${isSelected ? 'text-on-primary' : 'text-muted'}`}
                  >
                    {day}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Button leftIcon={Check} size="lg" fullWidth className="mt-4" onPress={onSave}>
            Lưu lịch trình
          </Button>
        </View>
      </View>
    </Modal>
  );
}
