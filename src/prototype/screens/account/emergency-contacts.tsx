// SRS #22 Emergency Contacts — receive SOS alerts with live-location link (3.2.32).
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Pencil, Trash2 } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { ProtoScreen } from '../../kit/layout';
import { Avatar, Button, Card, Field, SectionTitle } from '../../kit/primitives';
import { CONTACTS } from '../../mock/data';

export function EmergencyContactsScreen() {
  return (
    <ProtoScreen title="Liên hệ khẩn cấp">
      <Card className="bg-brand-50 border-brand-50">
        <Text className="text-sm text-brand-900">
          Khi bạn bật SOS, những người này nhận tin nhắn kèm đường dẫn vị trí trực tiếp. Cần ít nhất
          1 liên hệ trước khi đặt chỗ hoặc đăng chuyến.
        </Text>
      </Card>
      <SectionTitle title={`Danh sách (${CONTACTS.length}/5)`} />
      {CONTACTS.map((contact) => (
        <Card key={contact.id} className="flex-row items-center mb-2">
          <Avatar name={contact.name} size={40} />
          <View className="flex-1 ml-3">
            <Text className="text-[15px] font-semibold text-ink">{contact.name}</Text>
            <Text className="text-xs text-muted">
              {contact.relation} · {contact.phone}
            </Text>
          </View>
          <Pressable accessibilityLabel="Sửa" className="w-11 h-11 items-center justify-center">
            <Pencil size={18} color={colors.textMuted} />
          </Pressable>
          <Pressable accessibilityLabel="Xóa" className="w-11 h-11 items-center justify-center">
            <Trash2 size={18} color={colors.danger} />
          </Pressable>
        </Card>
      ))}
      <SectionTitle title="Thêm liên hệ" />
      <Card>
        <Field label="Họ tên" placeholder="Nguyễn Văn A" />
        <Field label="Mối quan hệ" placeholder="Ví dụ: Bố, Mẹ, Bạn" />
        <Field label="Số điện thoại" keyboardType="phone-pad" placeholder="09xx xxx xxx" />
        <Button label="Thêm liên hệ" />
      </Card>
    </ProtoScreen>
  );
}
