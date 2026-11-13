// SRS #30 Chat — adapted from Grab driver chat on Mobbin: header with vehicle, date pill,
// collapsible "Gợi ý trả lời" panel, "+" attach and round send button.
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Pencil,
  Phone,
  Plus,
  Send,
  Sparkles,
} from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import { colors } from '@/theme/colors';
import { MockBanner } from '../../kit/layout';
import { Avatar } from '../../kit/primitives';
import { useGo } from '../../navigation';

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
const SUGGESTIONS = ['Vâng, tôi sẽ đợi bạn', 'Bạn đến gần chưa?', 'Tôi đang ra điểm đón'];

export function ChatScreen() {
  const go = useGo();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(true);
  const [draft, setDraft] = useState('');

  return (
    <View className="flex-1 bg-primary-soft" style={{ paddingTop: insets.top }}>
      <MockBanner />
      <View className="flex-row items-center px-2 py-2">
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : go('messages'))}
          accessibilityLabel="Quay lại"
          className="w-11 h-11 items-center justify-center"
        >
          <Icon icon={ArrowLeft} size="lg" />
        </Pressable>
        <Avatar name="Nguyễn Minh Khoa" size={40} />
        <View className="flex-1 ml-2">
          <Text className="text-[15px] font-bold text-ink">Nguyễn Minh Khoa</Text>
          <Text className="text-xs text-muted">51H-123.45 · Toyota Vios Trắng</Text>
        </View>
        <Pressable
          accessibilityLabel="Gọi điện"
          className="w-11 h-11 rounded-full bg-surface items-center justify-center mr-2"
        >
          <Icon icon={Phone} size="md" />
        </Pressable>
      </View>

      <ScrollView className="flex-1" contentContainerStyle={{ padding: 16 }}>
        <View className="self-center bg-surface/70 rounded-full px-3 py-1 mb-4">
          <Text className="text-xs text-muted">Hôm nay</Text>
        </View>
        {MESSAGES.map((message) => (
          <View
            key={message.id}
            className={`mb-3 max-w-[80%] ${message.mine ? 'self-end' : 'self-start'}`}
          >
            <View
              className={`rounded-2xl px-4 py-2.5 ${message.mine ? 'bg-primary' : 'bg-surface'}`}
            >
              <Text className={`text-[15px] ${message.mine ? 'text-on-primary' : 'text-ink'}`}>
                {message.text}
              </Text>
              <Text
                className={`text-[11px] mt-1 text-right ${message.mine ? 'text-on-primary/70' : 'text-muted'}`}
              >
                {message.time}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>

      <View
        className="bg-surface rounded-t-3xl px-4 pt-3"
        style={{ paddingBottom: Math.max(insets.bottom, 12) }}
      >
        <Pressable
          onPress={() => setOpen(!open)}
          className="flex-row items-center min-h-[40px]"
          accessibilityRole="button"
        >
          <Icon icon={Sparkles} size="sm" tone="primary" />
          <Text className="flex-1 text-sm font-bold text-primary ml-2">Gợi ý trả lời</Text>
          {open ? (
            <Icon icon={ChevronDown} size="md" tone="muted" />
          ) : (
            <Icon icon={ChevronUp} size="md" tone="muted" />
          )}
        </Pressable>
        {open ? (
          <View>
            {SUGGESTIONS.map((text) => (
              <Pressable
                key={text}
                onPress={() => setDraft(text)}
                className="bg-neutral-50 rounded-xl px-3 min-h-[40px] justify-center mb-2"
              >
                <Text className="text-sm text-ink">{text}</Text>
              </Pressable>
            ))}
            <View className="flex-row items-center min-h-[36px] mb-1">
              <Icon icon={Pencil} size="xs" tone="muted" />
              <Text className="text-sm text-muted ml-2">Tự soạn tin nhắn</Text>
            </View>
          </View>
        ) : null}
        <View className="flex-row items-center border-t border-neutral-100 pt-3">
          <Pressable
            accessibilityLabel="Đính kèm"
            className="w-11 h-11 items-center justify-center"
          >
            <Icon icon={Plus} size="lg" />
          </Pressable>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Nhập tin nhắn"
            placeholderTextColor={colors.textSubtle}
            className="flex-1 border border-neutral-200 rounded-full px-4 min-h-[44px] text-[15px] text-ink"
          />
          <Pressable
            accessibilityLabel="Gửi"
            className={`w-11 h-11 rounded-full items-center justify-center ml-2 ${
              draft ? 'bg-primary' : 'bg-neutral-200'
            }`}
          >
            <Icon icon={Send} size="md" tone="on-primary" />
          </Pressable>
        </View>
      </View>
    </View>
  );
}
