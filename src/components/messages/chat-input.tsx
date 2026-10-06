import React from 'react';
import { View, TextInput, TouchableOpacity } from 'react-native';
import { Send } from 'lucide-react-native';
import { colors } from '@/theme/colors';

interface Props {
  value: string;
  onChangeText: (text: string) => void;
  canSend: boolean;
  onSend: () => void;
}

export function ChatInput({ value, onChangeText, canSend, onSend }: Props) {
  return (
    <View className="flex-row items-end px-3 py-2 bg-white border-t border-gray-100">
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder="Nhập tin nhắn…"
        placeholderTextColor={colors.textSubtle}
        multiline
        className="flex-1 bg-gray-100 rounded-2xl px-4 py-2.5 text-sm text-ink max-h-28"
        accessibilityLabel="Nội dung tin nhắn"
      />
      <TouchableOpacity
        onPress={onSend}
        disabled={!canSend}
        className={`w-11 h-11 rounded-full items-center justify-center ml-2 ${
          canSend ? 'bg-brand-700' : 'bg-gray-200'
        }`}
        accessibilityRole="button"
        accessibilityLabel="Gửi tin nhắn"
        accessibilityState={{ disabled: !canSend }}
      >
        <Send size={18} color={canSend ? colors.white : colors.textSubtle} />
      </TouchableOpacity>
    </View>
  );
}
