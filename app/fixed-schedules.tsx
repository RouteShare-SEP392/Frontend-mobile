import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Plus } from 'lucide-react-native';
import { TimePickerModal } from '@/components/home/time-picker-modal';
import { FixedScheduleModal } from '@/components/search/fixed-schedule-modal';
import { Icon } from '@/components/ui/icon';
import { Card, EmptyState } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Clock, Pencil, Trash } from '@/components/ui/solid-icons';
import { useFixedSchedules } from '@/hooks/use-fixed-schedules';
import { formatDays } from '@/lib/format-days';
import { formatScheduleRoute } from '@/stores/use-fixed-schedules-store';

export default function FixedSchedulesScreen() {
  const {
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
  } = useFixedSchedules();

  return (
    <Screen
      scroll
      contentClassName="px-4 pt-4 pb-8"
      header={<ScreenHeader title="Lịch trình cố định" />}
    >
      {schedules.length === 0 ? (
        <EmptyState
          art="calendar"
          title="Chưa có lịch trình cố định nào"
          body="Thêm lịch để tìm chuyến nhanh hơn mỗi ngày."
        />
      ) : (
        schedules.map((schedule) => (
          <Card key={schedule.id} className="shadow-sm mb-3 flex-row items-center">
            <View className="w-10 h-10 rounded-xl bg-primary-soft items-center justify-center mr-3">
              <Icon icon={Clock} size="md" tone="primary" />
            </View>
            <View className="flex-1 mr-2">
              <Text className="text-sm font-bold text-ink" numberOfLines={1}>
                {schedule.title}
              </Text>
              <Text className="text-xs text-muted mt-0.5">
                {schedule.time} · {formatDays(schedule.days)}
              </Text>
              {formatScheduleRoute(schedule) ? (
                <Text className="text-xs text-muted mt-0.5" numberOfLines={1}>
                  {formatScheduleRoute(schedule)}
                </Text>
              ) : null}
            </View>
            <Pressable
              onPress={() => openEditSheet(schedule)}
              className="w-11 h-11 rounded-full bg-surface-muted items-center justify-center mr-1.5"
              accessibilityRole="button"
              accessibilityLabel={`Sửa ${schedule.title}`}
            >
              <Icon icon={Pencil} size="sm" tone="ink" />
            </Pressable>
            <Pressable
              onPress={() => handleDelete(schedule)}
              className="w-11 h-11 rounded-full bg-danger-soft items-center justify-center"
              accessibilityRole="button"
              accessibilityLabel={`Xoá ${schedule.title}`}
            >
              <Icon icon={Trash} size="sm" tone="danger" />
            </Pressable>
          </Card>
        ))
      )}

      <Pressable
        onPress={openAddSheet}
        accessibilityRole="button"
        accessibilityLabel="Thêm lịch trình mới"
        className="flex-row items-center justify-center bg-surface border border-dashed border-primary-border rounded-2xl py-3.5 min-h-12 mb-8"
      >
        <Icon icon={Plus} size="md" tone="primary" />
        <Text className="text-primary font-bold text-sm ml-1.5">Thêm lịch trình mới</Text>
      </Pressable>

      <FixedScheduleModal
        visible={isSheetOpen}
        editing={!!editingId}
        title={title}
        onChangeTitle={setTitle}
        time={time}
        onOpenTimePicker={() => setTimePickerOpen(true)}
        selectedDays={selectedDays}
        onToggleDay={toggleDay}
        onSave={handleSave}
        onClose={() => setSheetOpen(false)}
      />

      <TimePickerModal
        visible={isTimePickerOpen}
        value={time}
        onConfirm={(newTime) => {
          setTime(newTime);
          setTimePickerOpen(false);
        }}
        onClose={() => setTimePickerOpen(false)}
      />
    </Screen>
  );
}
