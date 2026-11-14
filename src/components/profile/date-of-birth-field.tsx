import React, { useState } from 'react';
import { Modal, Platform, Text, Pressable, View } from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { X } from 'lucide-react-native';
import { Calendar } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';
import {
  DATE_OF_BIRTH_MIN,
  DATE_OF_BIRTH_PICKER_DEFAULT,
  dateToIsoDate,
  formatDateOfBirth,
  getDateOfBirthError,
  isoDateToDate,
} from '@/lib/profile-form';

type Props = {
  value: string;
  onChange: (value: string) => void;
};

export function DateOfBirthField({ value, onChange }: Props) {
  const [nativePicker, setNativePicker] = useState<
    typeof import('@react-native-community/datetimepicker') | null
  >(null);
  const [iosDraft, setIosDraft] = useState<Date | null>(null);
  const [manualDraft, setManualDraft] = useState<string | null>(null);
  const [manualError, setManualError] = useState<string>();
  const shown = formatDateOfBirth(value);
  const pickerValue = isoDateToDate(value || DATE_OF_BIRTH_PICKER_DEFAULT);
  const minimumDate = isoDateToDate(DATE_OF_BIRTH_MIN);
  const maximumDate = new Date();

  const openPicker = () => {
    try {
      // The installed development build may predate this native dependency.
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const picker: typeof import('@react-native-community/datetimepicker') = require('@react-native-community/datetimepicker');
      if (Platform.OS !== 'android') {
        setNativePicker(picker);
        setIosDraft(pickerValue);
        return;
      }
      picker.DateTimePickerAndroid.open({
        value: pickerValue,
        mode: 'date',
        display: 'spinner',
        minimumDate,
        maximumDate,
        positiveButton: { label: 'Chọn' },
        negativeButton: { label: 'Hủy' },
        onChange: (event, date) => {
          if (event.type === 'set' && date) onChange(dateToIsoDate(date));
        },
      });
    } catch {
      setManualError(undefined);
      setManualDraft(shown ?? '');
    }
  };
  const DateTimePicker = nativePicker?.default;

  const confirmManualDate = () => {
    const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(manualDraft?.trim() ?? '');
    const date = match ? `${match[3]}-${match[2]}-${match[1]}` : '';
    const error = date ? getDateOfBirthError(date) : 'Nhập ngày sinh theo định dạng DD/MM/YYYY.';
    if (error) {
      setManualError(error);
      return;
    }
    onChange(date);
    setManualDraft(null);
  };

  return (
    <View className="flex-row items-center bg-surface rounded-2xl border border-border px-4 py-3.5 shadow-sm">
      <Pressable
        onPress={openPicker}
        accessibilityRole="button"
        accessibilityLabel="Chọn ngày sinh"
        className="flex-1 flex-row items-center"
      >
        <Icon icon={Calendar} size="md" tone="muted" />
        <Text className={`flex-1 ml-3 text-sm font-medium ${shown ? 'text-ink' : 'text-subtle'}`}>
          {shown ?? 'Chọn ngày sinh'}
        </Text>
      </Pressable>

      {shown ? (
        <Pressable
          onPress={() => onChange('')}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Xóa ngày sinh"
        >
          <Icon icon={X} size="md" tone="muted" />
        </Pressable>
      ) : null}

      <Modal visible={iosDraft !== null} transparent animationType="slide">
        <View className="flex-1 justify-end bg-ink/30">
          <View className="bg-surface rounded-t-3xl px-4 pt-4 pb-8">
            <View className="flex-row justify-between">
              <Pressable onPress={() => setIosDraft(null)} className="p-2">
                <Text className="text-sm font-semibold text-muted">Hủy</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  if (iosDraft) onChange(dateToIsoDate(iosDraft));
                  setIosDraft(null);
                }}
                className="p-2"
              >
                <Text className="text-sm font-bold text-primary">Xong</Text>
              </Pressable>
            </View>
            {iosDraft && DateTimePicker ? (
              <DateTimePicker
                value={iosDraft}
                mode="date"
                display="spinner"
                locale="vi-VN"
                minimumDate={minimumDate}
                maximumDate={maximumDate}
                onChange={(_event, date) => {
                  if (date) setIosDraft(date);
                }}
              />
            ) : null}
          </View>
        </View>
      </Modal>
      <Modal visible={manualDraft !== null} transparent onRequestClose={() => setManualDraft(null)}>
        <View className="flex-1 justify-center bg-black/30 px-6">
          <View className="gap-3 rounded-2xl bg-white p-4">
            <Text className="font-semibold">Nhập ngày sinh</Text>
            <TextInput
              accessibilityLabel="Ngày sinh"
              placeholder="DD/MM/YYYY"
              value={manualDraft ?? ''}
              onChangeText={setManualDraft}
              maxLength={10}
              className="rounded-xl border border-gray-200 p-3"
            />
            {manualError && (
              <Text accessibilityRole="alert" className="text-red-700">
                {manualError}
              </Text>
            )}
            <View className="flex-row justify-end gap-3">
              <TouchableOpacity
                accessibilityRole="button"
                className="min-h-11 justify-center px-3"
                onPress={() => setManualDraft(null)}
              >
                <Text>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                accessibilityRole="button"
                className="min-h-11 justify-center px-3"
                onPress={confirmManualDate}
              >
                <Text className="font-bold text-brand-700">Xong</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
