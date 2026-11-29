import React, { useRef, useState } from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronDown, ChevronUp } from 'lucide-react-native';
import { Pencil, Send, Sparkles } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';
import { IconButton } from '@/components/ui/icon-button';
import { colors } from '@/theme/colors';

// Pickup-coordination replies — tapping one fills the input so it can be edited before sending.
const SUGGESTIONS = ['Vâng, tôi sẽ đợi bạn', 'Bạn đến gần chưa?', 'Tôi đang ra điểm đón'];

interface Props {
  value: string;
  onChangeText: (text: string) => void;
  canSend: boolean;
  onSend: () => void;
}

/** Bottom sheet of the chat: collapsible "Gợi ý trả lời" list above a rounded input + send. */
export function ChatComposer({ value, onChangeText, canSend, onSend }: Props) {
  const insets = useSafeAreaInsets();
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [open, setOpen] = useState(true);

  const pickSuggestion = (text: string) => {
    onChangeText(text);
    inputRef.current?.focus();
  };

  // Typing yourself folds the suggestions away so the conversation keeps its space.
  const compose = () => {
    setOpen(false);
    inputRef.current?.focus();
  };

  return (
    <View
      className="bg-surface rounded-t-3xl px-4 pt-3"
      style={{ paddingBottom: Math.max(insets.bottom, 12) }}
    >
      <Pressable
        onPress={() => setOpen((v) => !v)}
        className="flex-row items-center min-h-[40px]"
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={open ? 'Ẩn gợi ý trả lời' : 'Hiện gợi ý trả lời'}
      >
        <Icon icon={Sparkles} size="sm" tone="primary" />
        <Text className="flex-1 text-sm font-bold text-primary ml-2">Gợi ý trả lời</Text>
        <Icon icon={open ? ChevronDown : ChevronUp} size="md" tone="muted" />
      </Pressable>

      {open && (
        <View>
          {SUGGESTIONS.map((text) => (
            <Pressable
              key={text}
              onPress={() => pickSuggestion(text)}
              className="bg-neutral-50 rounded-xl px-3 min-h-[40px] justify-center mb-2 active:bg-neutral-100"
              accessibilityRole="button"
              accessibilityLabel={`Dùng gợi ý: ${text}`}
            >
              <Text className="text-sm text-ink">{text}</Text>
            </Pressable>
          ))}
          <Pressable
            onPress={compose}
            className="flex-row items-center min-h-[36px] mb-1"
            accessibilityRole="button"
          >
            <Icon icon={Pencil} size="xs" tone="muted" />
            <Text className="text-sm text-muted ml-2">Tự soạn tin nhắn</Text>
          </Pressable>
        </View>
      )}

      <View className="flex-row items-end border-t border-neutral-100 pt-3">
        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChangeText}
          placeholder="Nhập tin nhắn"
          placeholderTextColor={colors.textSubtle}
          multiline
          maxLength={1000}
          className="flex-1 border border-neutral-200 rounded-3xl px-4 py-2.5 min-h-[44px] max-h-28 text-[15px] text-ink"
          accessibilityLabel="Nội dung tin nhắn"
        />
        <IconButton
          icon={Send}
          accessibilityLabel="Gửi tin nhắn"
          variant="primary"
          disabled={!canSend}
          onPress={onSend}
          className="ml-2"
        />
      </View>
    </View>
  );
}
