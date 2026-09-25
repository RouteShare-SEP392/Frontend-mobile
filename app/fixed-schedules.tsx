import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, Modal, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ChevronLeft,
  Clock,
  Pencil,
  Trash2,
  Plus,
  X,
  Check,
  CalendarDays,
} from 'lucide-react-native';
import { TimePickerModal } from '@/components/home/time-picker-modal';
import {
  useFixedSchedulesStore,
  FixedSchedule,
  formatScheduleRoute,
} from '@/stores/use-fixed-schedules-store';
import { ALL_DAYS, formatDays } from '@/lib/format-days';

export default function FixedSchedulesScreen() {
  const router = useRouter();
  const { schedules, addSchedule, updateSchedule, removeSchedule } = useFixedSchedulesStore();

  const [isSheetOpen, setSheetOpen] = useState(false);
  const [isTimePickerOpen, setTimePickerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('07:00');
  const [selectedDays, setSelectedDays] = useState<string[]>([]);

  const openAddSheet = () => {
    setEditingId(null);
    setTitle('');
    setTime('07:00');
    setSelectedDays([]);
    setSheetOpen(true);
  };

  const openEditSheet = (schedule: FixedSchedule) => {
    setEditingId(schedule.id);
    setTitle(schedule.title);
    setTime(schedule.time);
    setSelectedDays(schedule.days);
    setSheetOpen(true);
  };

  const toggleDay = (day: string) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  };

  const handleSave = () => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      Alert.alert('Thiếu tên lịch trình', 'Vui lòng nhập tên cho lịch trình cố định.');
      return;
    }
    if (selectedDays.length === 0) {
      Alert.alert('Thiếu ngày lặp lại', 'Vui lòng chọn ít nhất 1 ngày trong tuần.');
      return;
    }

    if (editingId) {
      updateSchedule(editingId, { title: trimmedTitle, time, days: selectedDays });
    } else {
      addSchedule({ title: trimmedTitle, time, days: selectedDays });
    }
    setSheetOpen(false);
  };

  const handleDelete = (schedule: FixedSchedule) => {
    Alert.alert('Xoá lịch trình', `Xoá "${schedule.title}" khỏi danh sách?`, [
      { text: 'Huỷ', style: 'cancel' },
      {
        text: 'Xoá',
        style: 'destructive',
        onPress: () => removeSchedule(schedule.id),
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      {/* Top App Bar */}
      <View className="flex-row items-center px-4 py-3 bg-white border-b border-gray-100">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-canvas items-center justify-center mr-2 active:bg-gray-100"
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
        >
          <ChevronLeft size={22} color="#1A1F1C" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-ink flex-1">Lịch trình cố định</Text>
      </View>

      <ScrollView className="flex-1 px-4 pt-4" showsVerticalScrollIndicator={false}>
        {schedules.length === 0 ? (
          <View className="items-center justify-center py-16">
            <CalendarDays size={40} color="#d1d5db" />
            <Text className="text-sm text-muted mt-3 text-center">
              Chưa có lịch trình cố định nào.{'\n'}Thêm lịch để tìm chuyến nhanh hơn mỗi ngày.
            </Text>
          </View>
        ) : (
          schedules.map((schedule) => (
            <View
              key={schedule.id}
              className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm mb-3 flex-row items-center"
            >
              <View className="w-10 h-10 rounded-xl bg-brand-50 items-center justify-center mr-3">
                <Clock size={18} color="#1F5C45" />
              </View>
              <View className="flex-1 mr-2">
                <Text className="text-sm font-bold text-ink" numberOfLines={1}>
                  {schedule.title}
                </Text>
                <Text className="text-xs text-muted mt-0.5">
                  {schedule.time} · {formatDays(schedule.days)}
                </Text>
                {formatScheduleRoute(schedule) && (
                  <Text className="text-xs text-muted mt-0.5" numberOfLines={1}>
                    {formatScheduleRoute(schedule)}
                  </Text>
                )}
              </View>
              <TouchableOpacity
                onPress={() => openEditSheet(schedule)}
                className="w-9 h-9 rounded-full bg-canvas items-center justify-center mr-1.5 active:bg-gray-100"
                accessibilityRole="button"
                accessibilityLabel={`Sửa ${schedule.title}`}
              >
                <Pencil size={15} color="#1A1F1C" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleDelete(schedule)}
                className="w-9 h-9 rounded-full bg-red-50 items-center justify-center active:bg-red-100"
                accessibilityRole="button"
                accessibilityLabel={`Xoá ${schedule.title}`}
              >
                <Trash2 size={15} color="#dc2626" />
              </TouchableOpacity>
            </View>
          ))
        )}

        <TouchableOpacity
          onPress={openAddSheet}
          activeOpacity={0.8}
          className="flex-row items-center justify-center bg-white border border-dashed border-brand-200 rounded-2xl py-3.5 mb-8"
        >
          <Plus size={18} color="#1F5C45" />
          <Text className="text-brand-700 font-bold text-sm ml-1.5">Thêm lịch trình mới</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Add / Edit Sheet */}
      <Modal
        visible={isSheetOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setSheetOpen(false)}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => setSheetOpen(false)}
            className="flex-1"
          />

          <View className="bg-white rounded-t-3xl p-5 pb-8 shadow-2xl">
            <View className="flex-row items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <Text className="text-base font-bold text-ink">
                {editingId ? 'Sửa lịch trình' : 'Thêm lịch trình mới'}
              </Text>
              <TouchableOpacity
                onPress={() => setSheetOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center"
                accessibilityRole="button"
                accessibilityLabel="Đóng"
              >
                <X size={16} color="#5B6660" />
              </TouchableOpacity>
            </View>

            <Text className="text-[10px] uppercase font-bold text-muted tracking-wider mb-1.5">
              Tên lịch trình
            </Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="VD: Sáng đi học / đi làm"
              placeholderTextColor="#9ca3af"
              className="bg-canvas border border-gray-200 rounded-2xl px-3.5 py-3 text-sm font-semibold text-ink mb-4"
            />

            <Text className="text-[10px] uppercase font-bold text-muted tracking-wider mb-1.5">
              Giờ khởi hành
            </Text>
            <TouchableOpacity
              onPress={() => setTimePickerOpen(true)}
              activeOpacity={0.7}
              className="flex-row items-center bg-canvas border border-gray-200 rounded-2xl px-3.5 py-3 mb-4"
            >
              <Clock size={16} color="#1F5C45" />
              <Text className="text-sm font-bold text-ink ml-2">{time}</Text>
            </TouchableOpacity>

            <Text className="text-[10px] uppercase font-bold text-muted tracking-wider mb-1.5">
              Ngày lặp lại
            </Text>
            <View className="flex-row justify-between mb-2">
              {ALL_DAYS.map((day) => {
                const isSelected = selectedDays.includes(day);
                return (
                  <TouchableOpacity
                    key={day}
                    onPress={() => toggleDay(day)}
                    className={`w-9 h-9 rounded-full items-center justify-center ${
                      isSelected ? 'bg-brand-700' : 'bg-gray-100'
                    }`}
                    accessibilityRole="button"
                    accessibilityLabel={day}
                  >
                    <Text
                      className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-muted'}`}
                    >
                      {day}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              onPress={handleSave}
              activeOpacity={0.8}
              className="flex-row items-center justify-center bg-brand-700 py-3.5 rounded-2xl mt-4 shadow-md shadow-brand-700/20"
            >
              <Check size={18} color="#ffffff" />
              <Text className="text-white font-bold text-sm ml-1.5">Lưu lịch trình</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <TimePickerModal
        visible={isTimePickerOpen}
        value={time}
        onConfirm={(newTime) => {
          setTime(newTime);
          setTimePickerOpen(false);
        }}
        onClose={() => setTimePickerOpen(false)}
      />
    </SafeAreaView>
  );
}
