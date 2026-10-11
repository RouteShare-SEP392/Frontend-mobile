import React, { useState, forwardRef } from 'react';
import { View, TextInput, TouchableOpacity, type TextInputProps } from 'react-native';
import { Lock, Eye, EyeOff } from 'lucide-react-native';

export interface PasswordInputProps extends Omit<TextInputProps, 'secureTextEntry'> {
  containerClassName?: string;
  hasError?: boolean;
}

export const PasswordInput = forwardRef<TextInput, PasswordInputProps>(function PasswordInput(
  {
    containerClassName,
    hasError,
    placeholder = 'Nhập mật khẩu',
    placeholderTextColor = '#9ca3af',
    className,
    ...props
  },
  ref,
) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <View
      className={`flex-row items-center bg-canvas border rounded-xl px-3.5 py-3 ${
        hasError ? 'border-red-400' : 'border-gray-200 focus:border-brand-700'
      } ${containerClassName || ''}`}
    >
      <Lock size={18} color="#9ca3af" />
      <TextInput
        ref={ref}
        placeholder={placeholder}
        placeholderTextColor={placeholderTextColor}
        secureTextEntry={!showPassword}
        autoCapitalize="none"
        className={`ml-2.5 flex-1 text-sm text-ink ${className || ''}`}
        {...props}
      />
      <TouchableOpacity
        onPress={() => setShowPassword((prev) => !prev)}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        className="p-1"
        accessibilityRole="button"
        accessibilityLabel={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
      >
        {showPassword ? <EyeOff size={18} color="#9ca3af" /> : <Eye size={18} color="#9ca3af" />}
      </TouchableOpacity>
    </View>
  );
});
