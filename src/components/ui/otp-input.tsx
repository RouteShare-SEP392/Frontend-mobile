import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

export interface OtpInputProps {
  value: string;
  onChangeText: (code: string) => void;
  length?: number;
  hasError?: boolean;
  autoFocus?: boolean;
  accessibilityLabel?: string;
}

/**
 * 6-digit OTP box input displaying visible digits (no masking) without decorative icons.
 */
export function OtpInput({
  value,
  onChangeText,
  length = 6,
  hasError = false,
  autoFocus = true,
  accessibilityLabel = 'Nhập mã xác thực 6 chữ số',
}: OtpInputProps) {
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);

  const digits = value.replace(/[^0-9]/g, '').slice(0, length);
  const activeIndex = Math.min(digits.length, length - 1);

  return (
    <Pressable
      onPress={() => inputRef.current?.focus()}
      className="relative flex-row items-center justify-center gap-2.5"
    >
      {Array.from({ length }, (_, index) => {
        const char = digits[index] ?? '';
        const isActive = focused && index === activeIndex;
        const borderClass = hasError
          ? 'border-danger'
          : isActive
            ? 'border-primary border-2'
            : char
              ? 'border-border-strong'
              : 'border-border';

        return (
          <View
            key={index}
            className={`h-12 w-11 rounded-xl bg-surface border items-center justify-center ${borderClass}`}
          >
            <Text className="text-xl font-bold text-ink">{char}</Text>
          </View>
        );
      })}
      <TextInput
        ref={inputRef}
        value={digits}
        onChangeText={(text) => onChangeText(text.replace(/[^0-9]/g, '').slice(0, length))}
        keyboardType="number-pad"
        maxLength={length}
        autoFocus={autoFocus}
        caretHidden
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        accessibilityLabel={accessibilityLabel}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={styles.hiddenInput}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hiddenInput: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    opacity: 0,
  },
});
