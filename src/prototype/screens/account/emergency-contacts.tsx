// SRS #22 Emergency Contacts (3.2.32) — adapted from Grab on Mobbin:
// illustrated intro when empty ("Keep your loved ones informed"), then a simple list with a
// fixed bottom "Thêm" button.
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronRight, CircleHelp, Siren } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { ProtoScreen } from '../../kit/layout';
import { Avatar, Button, Card, Field, Segmented } from '../../kit/primitives';
import { CONTACTS } from '../../mock/data';

export function EmergencyContactsScreen() {
  const [state, setState] = useState('Đã có liên hệ');
  const [adding, setAdding] = useState(false);
  const empty = state === 'Chưa có';

  if (empty) {
    return (
      <ProtoScreen
        title="Liên hệ khẩn cấp"
        background="bg-red-50"
        footer={<Button label="Thêm liên hệ khẩn cấp" onPress={() => setState('Đã có liên hệ')} />}
      >
        <Segmented options={['Chưa có', 'Đã có liên hệ']} value={state} onChange={setState} />
        <Text className="text-3xl font-bold text-red-900 mt-8 leading-10">
          Giúp người thân luôn yên tâm
        </Text>
        <Text className="text-base text-red-900/80 mt-3 leading-6">
          Thêm tối đa 5 liên hệ khẩn cấp. Khi bạn bật SOS, họ nhận ngay tin nhắn kèm vị trí trực
          tiếp của bạn.
        </Text>
        <View className="items-center mt-10">
          <View className="w-44 h-44 rounded-full bg-red-100 items-center justify-center">
            <View className="w-28 h-28 rounded-3xl bg-red-500 items-center justify-center">
              <Siren size={56} color={colors.white} />
            </View>
          </View>
        </View>
      </ProtoScreen>
    );
  }

  return (
    <ProtoScreen
      title="Liên hệ khẩn cấp"
      background="bg-white"
      right={
        <Pressable accessibilityLabel="Trợ giúp" className="w-11 h-11 items-center justify-center">
          <CircleHelp size={20} color={colors.text} />
        </Pressable>
      }
      footer={<Button label={adding ? 'Lưu liên hệ' : 'Thêm'} onPress={() => setAdding(!adding)} />}
    >
      <Segmented options={['Chưa có', 'Đã có liên hệ']} value={state} onChange={setState} />
      <Text className="text-sm text-muted mt-4 mb-2">
        Khi bạn dùng SOS, chúng tôi chia sẻ thông tin chuyến và vị trí trực tiếp của bạn với các
        liên hệ này. Cần ít nhất 1 liên hệ trước khi đặt hoặc đăng chuyến.
      </Text>
      {CONTACTS.map((contact) => (
        <Pressable
          key={contact.id}
          onPress={() => setAdding(true)}
          className="flex-row items-center py-3 min-h-[60px] border-b border-gray-100"
        >
          <Avatar name={contact.name} size={44} />
          <View className="flex-1 ml-3">
            <Text className="text-[15px] font-semibold text-ink">{contact.name}</Text>
            <Text className="text-xs text-muted">
              {contact.relation} · {contact.phone}
            </Text>
          </View>
          <ChevronRight size={18} color={colors.textSubtle} />
        </Pressable>
      ))}
      {adding ? (
        <Card className="mt-4">
          <Field label="Họ tên" placeholder="Nguyễn Văn A" />
          <Field label="Mối quan hệ" placeholder="Ví dụ: Bố, Mẹ, Bạn" />
          <Field label="Số điện thoại" keyboardType="phone-pad" placeholder="09xx xxx xxx" />
          <Text className="text-xs text-red-600">Xóa liên hệ</Text>
        </Card>
      ) : null}
    </ProtoScreen>
  );
}
