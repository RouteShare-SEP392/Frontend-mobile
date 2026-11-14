import { useState } from 'react';
import { Alert } from 'react-native';
import { type FixedSchedule, useFixedSchedulesStore } from '@/stores/use-fixed-schedules-store';

/** Manages fixed schedule list, add/edit modal form state, validation, and deletion confirmation. */
export function useFixedSchedules() {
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

  return {
    schedules,
    isSheetOpen,
    setSheetOpen,
    isTimePickerOpen,
    setTimePickerOpen,
    editingId,
    title,
    setTitle,
    time,
    setTime,
    selectedDays,
    openAddSheet,
    openEditSheet,
    toggleDay,
    handleSave,
    handleDelete,
  };
}
