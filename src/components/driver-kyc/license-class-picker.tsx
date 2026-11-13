import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Modal } from 'react-native';
import { ChevronDown } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import { LICENSE_CLASSES } from '@/constants/driver-kyc';

interface Props {
  value: string | null;
  onChange: (value: string) => void;
}

export function LicenseClassPicker({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const selected = LICENSE_CLASSES.find((c) => c.value === value);

  return (
    <>
      <TouchableOpacity
        onPress={() => setOpen(true)}
        className="bg-canvas border border-border rounded-xl px-4 py-3.5 flex-row items-center justify-between"
        accessibilityRole="button"
        accessibilityLabel="Chọn hạng giấy phép lái xe"
      >
        <Text className={`text-sm ${selected ? 'font-semibold text-ink' : 'text-muted'}`}>
          {selected ? selected.label : 'Chọn hạng bằng lái'}
        </Text>
        <Icon icon={ChevronDown} size="md" tone="subtle" />
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View className="flex-1 justify-end" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}>
          <View className="bg-surface rounded-t-3xl p-5 max-h-[70%]">
            <Text className="text-base font-bold text-ink mb-3">Chọn hạng giấy phép lái xe</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              {LICENSE_CLASSES.map((item) => {
                const isSelected = item.value === value;
                return (
                  <TouchableOpacity
                    key={item.value}
                    onPress={() => {
                      onChange(item.value);
                      setOpen(false);
                    }}
                    className={`p-3.5 rounded-xl mb-2 border ${
                      isSelected ? 'border-primary bg-primary-soft' : 'border-border bg-canvas'
                    }`}
                  >
                    <Text
                      className={`font-semibold text-sm ${isSelected ? 'text-primary' : 'text-ink'}`}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            <TouchableOpacity
              onPress={() => setOpen(false)}
              className="mt-3 bg-surface-muted py-3 rounded-xl items-center"
            >
              <Text className="font-semibold text-ink text-sm">Đóng</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}
