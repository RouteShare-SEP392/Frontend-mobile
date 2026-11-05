import React, { useState } from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft, Pencil, Phone, Plus, Trash2 } from 'lucide-react-native';
import { ContactFormModal } from '@/components/emergency-contacts/contact-form-modal';
import type { EmergencyContactFormValues } from '@/lib/validation/emergency-contact.schema';
import {
  useEmergencyContactsStore,
  type EmergencyContact,
} from '@/stores/use-emergency-contacts-store';

type FormState = { contact: EmergencyContact | null } | null;

export default function EmergencyContactsScreen() {
  const router = useRouter();
  const { required } = useLocalSearchParams<{ required?: string }>();
  const { contacts, addContact, updateContact, removeContact } = useEmergencyContactsStore();
  const [form, setForm] = useState<FormState>(null);

  const save = (values: EmergencyContactFormValues) => {
    const editing = form?.contact;
    if (editing) updateContact(editing.id, values);
    else addContact(values);
    setForm(null);
    // Opened from a trip or booking flow: the first contact unblocks it.
    if (required && !editing && contacts.length === 0) router.back();
  };

  const confirmRemove = (contact: EmergencyContact) => {
    const isLast = contacts.length === 1;
    Alert.alert(
      'Xoá liên hệ',
      isLast
        ? `Đây là liên hệ cuối cùng. Nếu xoá "${contact.name}", bạn sẽ không thể đăng hoặc đặt chuyến cho đến khi thêm liên hệ mới.`
        : `Xoá "${contact.name}" khỏi danh sách?`,
      [
        { text: 'Huỷ', style: 'cancel' },
        { text: 'Xoá', style: 'destructive', onPress: () => removeContact(contact.id) },
      ],
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <View className="flex-row items-center px-4 py-3 bg-white border-b border-gray-100">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-11 h-11 rounded-full bg-canvas items-center justify-center mr-2"
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
        >
          <ChevronLeft size={22} color="#1A1F1C" />
        </TouchableOpacity>
        <Text accessibilityRole="header" className="text-lg font-bold text-ink flex-1">
          Liên hệ khẩn cấp
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Text className="text-sm text-muted mb-4">
          {required
            ? 'Bạn cần thêm ít nhất 1 liên hệ khẩn cấp trước khi đăng hoặc đặt chuyến.'
            : 'Liên hệ chỉ được giữ trong phiên hiện tại. Ứng dụng chưa hỗ trợ tự gửi cảnh báo SOS.'}
        </Text>
        {contacts.length === 0 && (
          <View className="items-center py-12">
            <Phone size={40} color="#d1d5db" />
            <Text className="text-sm text-muted mt-3">Chưa có liên hệ khẩn cấp nào.</Text>
          </View>
        )}
        {contacts.map((contact) => (
          <View
            key={contact.id}
            className="bg-white rounded-2xl p-4 border border-gray-100 mb-3 flex-row items-center"
          >
            <View className="flex-1 mr-2">
              <Text className="text-sm font-bold text-ink" numberOfLines={1}>
                {contact.name}
              </Text>
              <Text className="text-xs text-muted mt-0.5">
                {contact.relationship} · {contact.phone}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setForm({ contact })}
              accessibilityRole="button"
              accessibilityLabel={`Sửa liên hệ ${contact.name}`}
              className="w-11 h-11 items-center justify-center"
            >
              <Pencil size={18} color="#1F5C45" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => confirmRemove(contact)}
              accessibilityRole="button"
              accessibilityLabel={`Xoá liên hệ ${contact.name}`}
              className="w-11 h-11 items-center justify-center"
            >
              <Trash2 size={18} color="#dc2626" />
            </TouchableOpacity>
          </View>
        ))}
        <TouchableOpacity
          onPress={() => setForm({ contact: null })}
          accessibilityRole="button"
          accessibilityLabel="Thêm liên hệ"
          className="min-h-12 rounded-2xl bg-brand-700 flex-row items-center justify-center mt-1"
        >
          <Plus size={18} color="#ffffff" />
          <Text className="text-white font-bold ml-2">Thêm liên hệ</Text>
        </TouchableOpacity>
      </ScrollView>

      {form && (
        <ContactFormModal
          contact={form.contact}
          contacts={contacts}
          onClose={() => setForm(null)}
          onSave={save}
        />
      )}
    </SafeAreaView>
  );
}
