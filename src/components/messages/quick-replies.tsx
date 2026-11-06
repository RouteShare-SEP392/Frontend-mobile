import React from 'react';
import { ScrollView, Text, Pressable, StyleSheet } from 'react-native';
import { colors } from '@/theme/colors';

// Common pickup-coordination messages — one tap instead of typing while on the street.
const QUICK_REPLIES = [
  'Tôi đã tới điểm đón',
  'Tôi sẽ trễ khoảng 5 phút',
  'Bạn đang ở đâu?',
  'Tôi mặc áo …, đứng ở cổng',
  'Cảm ơn bạn!',
];

interface Props {
  onSend: (text: string) => void;
}

export function QuickReplies({ onSend }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.strip}
      contentContainerStyle={styles.row}
      keyboardShouldPersistTaps="handled"
    >
      {QUICK_REPLIES.map((text) => (
        <Pressable
          key={text}
          onPress={() => onSend(text)}
          style={styles.chip}
          accessibilityRole="button"
          accessibilityLabel={`Gửi nhanh: ${text}`}
        >
          <Text style={styles.label}>{text}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // ScrollView grows by default, which would take height from the message list and stretch the chips.
  strip: { flexGrow: 0, flexShrink: 0 },
  row: { alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, gap: 8 },
  chip: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: 999,
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
  },
  label: { fontSize: 13, fontWeight: '600', color: colors.primaryDark },
});
