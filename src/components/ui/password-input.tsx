import React, { useState, forwardRef } from 'react';
import { View, TextInput, Pressable, type TextInputProps } from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import { Lock } from '@/components/ui/solid-icons';
import { colors } from '@/theme/colors';
import { Icon } from '@/components/ui/icon';

export interface PasswordInputProps extends Omit<TextInputProps, 'secureTextEntry'> {
  containerClassName?: string;
  hasError?: boolean;
}

export const PasswordInput = forwardRef<React.ComponentRef<typeof TextInput>, PasswordInputProps>(
  function PasswordInput(
    {
      containerClassName,
      hasError,
      placeholder = 'Nhập mật khẩu',
      placeholderTextColor = colors.textSubtle,
      className,
      ...props
    },
    ref,
  ) {
    const [showPassword, setShowPassword] = useState(false);

    return (
      <View
        className={`flex-row items-center bg-surface border rounded-xl px-3.5 min-h-[48px] ${
          hasError ? 'border-danger' : 'border-neutral-200 focus:border-primary'
        } ${containerClassName || ''}`}
      >
        <Icon icon={Lock} size="sm" tone="subtle" />
        <TextInput
          ref={ref}
          placeholder={placeholder}
          placeholderTextColor={placeholderTextColor}
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          className={`ml-2.5 flex-1 text-[15px] text-ink ${className || ''}`}
          {...props}
        />
        <Pressable
          onPress={() => setShowPassword((prev) => !prev)}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          className="p-1"
          accessibilityRole="button"
          accessibilityLabel={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
        >
          <Icon icon={showPassword ? EyeOff : Eye} size="sm" tone="subtle" />
        </Pressable>
      </View>
    );
  },
);
