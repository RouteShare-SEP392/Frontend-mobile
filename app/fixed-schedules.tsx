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

interface FixedSchedule {
  id: string;
  title: string;
  time: string;
  days: string[];
}

const ALL_DAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

// Mock data — matches the two examples shown on the Home screen's "Lịch
// trình cố định" card. No fixed-schedule backend/API exists yet.
const INITIAL_SCHEDULES: FixedSchedule[] = [
  { id: '1', title: 'Sáng đi học / đi làm', time: '07:00', days: ['T2', 'T3', 'T4', 'T5', 'T6'] },
  { id: '2', title: 'Chiều về nhà', time: '17:30', days: ['T2', 'T3'] },
];

function formatDays(days: string[]): string {
  if (days.length === 5 && ALL_DAYS.slice(0, 5).every((d) => days.includes(d))) {
    return 'T2 – T6';
  }
  if (days.length === 7) return 'Cả tuần';
  return days.join(', ');
}

export default function FixedSchedulesScreen() {
  const router = useRouter();
  const [schedules, setSchedules] = useState<FixedSchedule[]>(INITIAL_SCHEDULES);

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
      setSchedules((prev) =>
        prev.map((s) =>
          s.id === editingId ? { ...s, title: trimmedTitle, time, days: selectedDays } : s,
        ),
      );
    } else {
      setSchedules((prev) => [
        ...prev,
        { id: Date.now().toString(), title: trimmedTitle, time, days: selectedDays },
      ]);
    }
    setSheetOpen(false);
  };

  const handleDelete = (schedule: FixedSchedule) => {
    Alert.alert('Xoá lịch trình', `Xoá "${schedule.title}" khỏi danh sách?`, [
      { text: 'Huỷ', style: 'cancel' },
      {
        text: 'Xoá',
        style: 'destructive',
        onPress: () => setSchedules((prev) => prev.filter((s) => s.id !== schedule.id)),
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['top', 'bottom']}>
      {/* Top App Bar */}
      <View className="flex-row items-center px-4 py-3 bg-white border-b border-gray-100">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-gray-50 items-center justify-center mr-2 active:bg-gray-100"
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
        >
          <ChevronLeft size={22} color="#374151" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-gray-900 flex-1">Lịch trình cố định</Text>
      </View>

      <ScrollView className="flex-1 px-4 pt-4" showsVerticalScrollIndicator={false}>
        {schedules.length === 0 ? (
          <View className="items-center justify-center py-16">
            <CalendarDays size={40} color="#d1d5db" />
            <Text className="text-sm text-gray-400 mt-3 text-center">
              Chưa có lịch trình cố định nào.{'\n'}Thêm lịch để tìm chuyến nhanh hơn mỗi ngày.
            </Text>
          </View>
        ) : (
          schedules.map((schedule) => (
            <View
              key={schedule.id}
              className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm mb-3 flex-row items-center"
            >
              <View className="w-10 h-10 rounded-xl bg-emerald-50 items-center justify-center mr-3">
                <Clock size={18} color="#059669" />
              </View>
              <View className="flex-1 mr-2">
                <Text className="text-sm font-bold text-gray-900" numberOfLines={1}>
                  {schedule.title}
                </Text>
                <Text className="text-xs text-gray-400 mt-0.5">
                  {schedule.time} · {formatDays(schedule.days)}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => openEditSheet(schedule)}
                className="w-9 h-9 rounded-full bg-gray-50 items-center justify-center mr-1.5 active:bg-gray-100"
                accessibilityRole="button"
                accessibilityLabel={`Sửa ${schedule.title}`}
              >
                <Pencil size={15} color="#374151" />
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
          className="flex-row items-center justify-center bg-white border border-dashed border-emerald-300 rounded-2xl py-3.5 mb-8"
        >
          <Plus size={18} color="#059669" />
          <Text className="text-emerald-700 font-bold text-sm ml-1.5">Thêm lịch trình mới</Text>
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
              <Text className="text-base font-bold text-gray-900">
                {editingId ? 'Sửa lịch trình' : 'Thêm lịch trình mới'}
              </Text>
              <TouchableOpacity
                onPress={() => setSheetOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center"
                accessibilityRole="button"
                accessibilityLabel="Đóng"
              >
                <X size={16} color="#4b5563" />
              </TouchableOpacity>
            </View>

            <Text className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mb-1.5">
              Tên lịch trình
            </Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="VD: Sáng đi học / đi làm"
              placeholderTextColor="#9ca3af"
              className="bg-gray-50 border border-gray-200 rounded-2xl px-3.5 py-3 text-sm font-semibold text-gray-900 mb-4"
            />

            <Text className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mb-1.5">
              Giờ khởi hành
            </Text>
            <TouchableOpacity
              onPress={() => setTimePickerOpen(true)}
              activeOpacity={0.7}
              className="flex-row items-center bg-gray-50 border border-gray-200 rounded-2xl px-3.5 py-3 mb-4"
            >
              <Clock size={16} color="#059669" />
              <Text className="text-sm font-bold text-gray-900 ml-2">{time}</Text>
            </TouchableOpacity>

            <Text className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mb-1.5">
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
                      isSelected ? 'bg-emerald-600' : 'bg-gray-100'
                    }`}
                    accessibilityRole="button"
                    accessibilityLabel={day}
                  >
                    <Text
                      className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-gray-600'}`}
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
              className="flex-row items-center justify-center bg-emerald-600 py-3.5 rounded-2xl mt-4 shadow-md shadow-emerald-600/20"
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
