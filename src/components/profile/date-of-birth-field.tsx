import React, { useState } from 'react';
import { Modal, Platform, Text, TouchableOpacity, View } from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Calendar, X } from 'lucide-react-native';
import {
  DATE_OF_BIRTH_MIN,
  DATE_OF_BIRTH_PICKER_DEFAULT,
  dateToIsoDate,
  formatDateOfBirth,
  isoDateToDate,
} from '@/lib/profile-form';

type Props = {
  value: string;
  onChange: (value: string) => void;
};

export function DateOfBirthField({ value, onChange }: Props) {
  const [iosDraft, setIosDraft] = useState<Date | null>(null);
  const shown = formatDateOfBirth(value);
  const pickerValue = isoDateToDate(value || DATE_OF_BIRTH_PICKER_DEFAULT);
  const minimumDate = isoDateToDate(DATE_OF_BIRTH_MIN);
  const maximumDate = new Date();

  const openPicker = () => {
    if (Platform.OS !== 'android') {
      setIosDraft(pickerValue);
      return;
    }
    DateTimePickerAndroid.open({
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
  };

  return (
    <View className="flex-row items-center bg-white rounded-2xl border border-gray-100 px-4 py-3.5 shadow-sm">
      <TouchableOpacity
        onPress={openPicker}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel="Chọn ngày sinh"
        className="flex-1 flex-row items-center"
      >
        <Calendar size={18} color="#5B6660" />
        <Text className={`flex-1 ml-3 text-sm font-medium ${shown ? 'text-ink' : 'text-gray-400'}`}>
          {shown ?? 'Chọn ngày sinh'}
        </Text>
      </TouchableOpacity>

      {shown ? (
        <TouchableOpacity
          onPress={() => onChange('')}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Xóa ngày sinh"
        >
          <X size={18} color="#5B6660" />
        </TouchableOpacity>
      ) : null}

      <Modal visible={iosDraft !== null} transparent animationType="slide">
        <View className="flex-1 justify-end bg-black/30">
          <View className="bg-white rounded-t-3xl px-4 pt-4 pb-8">
            <View className="flex-row justify-between">
              <TouchableOpacity onPress={() => setIosDraft(null)} className="p-2">
                <Text className="text-sm font-semibold text-muted">Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  if (iosDraft) onChange(dateToIsoDate(iosDraft));
                  setIosDraft(null);
                }}
                className="p-2"
              >
                <Text className="text-sm font-bold text-brand-700">Xong</Text>
              </TouchableOpacity>
            </View>
            {iosDraft ? (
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
    </View>
  );
}
