import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pencil, Phone, Plus, Trash2 } from 'lucide-react-native';
import { ScreenHeader } from '@/components/ui/screen-header';
import { ContactFormModal } from '@/components/emergency-contacts/contact-form-modal';
import type { EmergencyContactFormValues } from '@/lib/validation/emergency-contact.schema';
import {
  useEmergencyContactsStore,
  type EmergencyContact,
} from '@/stores/use-emergency-contacts-store';
import { UberTileIcon } from '@/components/ui/uber-tile-icon';
import { Icon } from '@/components/ui/icon';
import { Trash } from '@/components/ui/solid-icons';

type FormState = { contact: EmergencyContact | null } | null;

export default function EmergencyContactsScreen() {
  const { contacts, addContact, updateContact, removeContact } = useEmergencyContactsStore();
  const [form, setForm] = useState<FormState>(null);

  const save = (values: EmergencyContactFormValues) => {
    const editing = form?.contact;
    if (editing) updateContact(editing.id, values);
    else addContact(values);
    setForm(null);
  };

  const confirmRemove = (contact: EmergencyContact) => {
    Alert.alert('Xoá liên hệ', `Xoá "${contact.name}" khỏi danh sách?`, [
      { text: 'Huỷ', style: 'cancel' },
      { text: 'Xoá', style: 'destructive', onPress: () => removeContact(contact.id) },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <ScreenHeader title="Liên hệ khẩn cấp" />

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Text className="text-sm text-muted mb-4">
          Liên hệ khẩn cấp là tùy chọn và chỉ được giữ trong phiên hiện tại.
        </Text>
        {contacts.length === 0 && (
          <View className="items-center py-12">
            <UberTileIcon name="shield" size={48} />
            <Text className="text-sm text-muted mt-3">Chưa có liên hệ khẩn cấp nào.</Text>
          </View>
        )}
        {contacts.map((contact) => (
          <View
            key={contact.id}
            className="bg-surface rounded-2xl p-4 border border-border mb-3 flex-row items-center"
          >
            <View className="flex-1 mr-2">
              <Text className="text-sm font-bold text-ink" numberOfLines={1}>
                {contact.name}
              </Text>
              <Text className="text-xs text-muted mt-0.5">
                {contact.relationship} · {contact.phone}
              </Text>
            </View>
            <Pressable
              onPress={() => setForm({ contact })}
              accessibilityRole="button"
              accessibilityLabel={`Sửa liên hệ ${contact.name}`}
              className="w-11 h-11 items-center justify-center"
            >
              <Icon icon={Pencil} size="md" tone="primary" />
            </Pressable>
            <Pressable
              onPress={() => confirmRemove(contact)}
              accessibilityRole="button"
              accessibilityLabel={`Xoá liên hệ ${contact.name}`}
              className="w-11 h-11 items-center justify-center"
            >
              <Icon icon={Trash} size="md" tone="danger" />
            </Pressable>
          </View>
        ))}
        <Pressable
          className="mt-1 flex-row items-center justify-center rounded-xl bg-primary px-4 py-3"
          accessibilityLabel="Thêm liên hệ"
          accessibilityRole="button"
          onPress={() => setForm({ contact: null })}
        >
          <Icon icon={Plus} size="md" tone="on-primary" />
          <Text className="ml-2 text-base font-semibold text-on-primary">Thêm liên hệ</Text>
        </Pressable>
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
