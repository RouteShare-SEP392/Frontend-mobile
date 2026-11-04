import React from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  emergencyContactSchema,
  isDuplicatePhone,
  normalizePhone,
  type EmergencyContactFormValues,
} from '@/lib/validation/emergency-contact.schema';
import type { EmergencyContact } from '@/stores/use-emergency-contacts-store';

const FIELDS = [
  { name: 'name', label: 'Họ tên', placeholder: 'VD: Nguyễn Văn An' },
  { name: 'phone', label: 'Số điện thoại', placeholder: 'VD: 0912345678' },
  { name: 'relationship', label: 'Mối quan hệ', placeholder: 'VD: Bố, Mẹ, Bạn thân' },
] as const;

interface Props {
  contact: EmergencyContact | null;
  contacts: EmergencyContact[];
  onClose: () => void;
  onSave: (values: EmergencyContactFormValues) => void;
}

/** Mount per open, so the fields start from the contact being edited. */
export function ContactFormModal({ contact, contacts, onClose, onSave }: Props) {
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<EmergencyContactFormValues>({
    resolver: zodResolver(emergencyContactSchema),
    defaultValues: {
      name: contact?.name ?? '',
      phone: contact?.phone ?? '',
      relationship: contact?.relationship ?? '',
    },
  });

  const submit = handleSubmit((values) => {
    if (isDuplicatePhone(contacts, values.phone, contact?.id)) {
      setError('phone', { message: 'Số điện thoại này đã có trong danh sách.' });
      return;
    }
    onSave({ ...values, phone: normalizePhone(values.phone) });
  });

  return (
    <Modal transparent visible animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 justify-end bg-black/40"
      >
        <View className="bg-white rounded-t-3xl p-5 pb-8">
          <Text accessibilityRole="header" className="text-lg font-bold text-ink mb-4">
            {contact ? 'Sửa liên hệ' : 'Thêm liên hệ'}
          </Text>
          {FIELDS.map((field) => (
            <View key={field.name} className="mb-3">
              <Text className="text-sm font-semibold text-ink mb-1">{field.label}</Text>
              <Controller
                control={control}
                name={field.name}
                render={({ field: { value, onChange, onBlur } }) => (
                  <TextInput
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholder={field.placeholder}
                    placeholderTextColor="#9ca3af"
                    accessibilityLabel={field.label}
                    keyboardType={field.name === 'phone' ? 'phone-pad' : 'default'}
                    className="min-h-11 border border-gray-200 rounded-xl px-3 text-ink"
                  />
                )}
              />
              {errors[field.name] && (
                <Text accessibilityRole="alert" className="text-xs text-red-700 mt-1">
                  {errors[field.name]?.message}
                </Text>
              )}
            </View>
          ))}
          <View className="flex-row gap-3 mt-2">
            <TouchableOpacity
              onPress={onClose}
              accessibilityRole="button"
              className="flex-1 min-h-12 rounded-2xl bg-gray-100 items-center justify-center"
            >
              <Text className="text-ink font-bold">Huỷ</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => void submit()}
              accessibilityRole="button"
              accessibilityLabel="Lưu liên hệ"
              className="flex-1 min-h-12 rounded-2xl bg-brand-700 items-center justify-center"
            >
              <Text className="text-white font-bold">Lưu</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
