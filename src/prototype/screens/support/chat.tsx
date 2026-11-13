// SRS #30 Chat — driver ↔ passengers of the same trip.
import React from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Phone, Send } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { ProtoScreen } from '../../kit/layout';

const MESSAGES = [
  {
    id: 'm1',
    mine: false,
    text: 'Chào bạn, mình sẽ đón ở cổng chính Ngã tư Thủ Đức nhé.',
    time: '06:58',
  },
  { id: 'm2', mine: true, text: 'Dạ vâng, em mặc áo xanh, đứng cạnh trạm xe buýt.', time: '07:00' },
  { id: 'm3', mine: false, text: 'Mình đến điểm đón rồi nhé, xe Vios trắng.', time: '07:12' },
];
const QUICK = ['Tôi đang đến', 'Tôi đã tới điểm đón', 'Chờ tôi 2 phút'];

export function ChatScreen() {
  return (
    <ProtoScreen
      title="Nguyễn Minh Khoa"
      subtitle="Chuyến 07:15 · 51H-123.45"
      scroll={false}
      right={
        <Pressable accessibilityLabel="Gọi điện" className="w-11 h-11 items-center justify-center">
          <Phone size={20} color={colors.primary} />
        </Pressable>
      }
      footer={
        <View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-2">
            {QUICK.map((text) => (
              <Pressable
                key={text}
                className="bg-brand-50 rounded-full px-3 min-h-[36px] justify-center mr-2"
              >
                <Text className="text-sm text-brand-700">{text}</Text>
              </Pressable>
            ))}
          </ScrollView>
          <View className="flex-row items-center">
            <TextInput
              placeholder="Nhập tin nhắn"
              placeholderTextColor={colors.textSubtle}
              className="flex-1 bg-gray-100 rounded-full px-4 min-h-[44px] text-[15px] text-ink"
            />
            <Pressable
              accessibilityLabel="Gửi"
              className="w-11 h-11 rounded-full bg-brand-700 items-center justify-center ml-2"
            >
              <Send size={18} color={colors.white} />
            </Pressable>
          </View>
        </View>
      }
    >
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 16 }}>
        <Text className="text-xs text-muted text-center mb-4">Hôm nay</Text>
        {MESSAGES.map((message) => (
          <View
            key={message.id}
            className={`mb-3 max-w-[80%] ${message.mine ? 'self-end' : 'self-start'}`}
          >
            <View
              className={`rounded-2xl px-4 py-2.5 ${message.mine ? 'bg-brand-700' : 'bg-white border border-gray-100'}`}
            >
              <Text className={`text-[15px] ${message.mine ? 'text-white' : 'text-ink'}`}>
                {message.text}
              </Text>
            </View>
            <Text className={`text-[11px] text-muted mt-1 ${message.mine ? 'text-right' : ''}`}>
              {message.time}
            </Text>
          </View>
        ))}
      </ScrollView>
    </ProtoScreen>
  );
}
