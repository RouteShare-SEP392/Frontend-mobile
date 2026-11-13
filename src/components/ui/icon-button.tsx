import React from 'react';
import { ActivityIndicator, Pressable } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { Icon, resolveTone } from './icon';
import { BUTTON_VARIANTS, type ButtonVariant } from './button';

const SIZES = {
  md: { box: 'w-11 h-11', icon: 'md' },
  lg: { box: 'w-[52px] h-[52px]', icon: 'lg' },
} as const;

interface IconButtonProps {
  icon: LucideIcon;
  /** Required: icon-only controls have no visible text. */
  accessibilityLabel: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  /** Both sizes keep the 44 pt minimum touch target. */
  size?: keyof typeof SIZES;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
  testID?: string;
}

/** Round icon-only button (close, call, more, back) on the shared variants. */
export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  variant = 'ghost',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  testID,
}: IconButtonProps) {
  const style = BUTTON_VARIANTS[variant];
  const dims = SIZES[size];
  const inactive = disabled || loading;
  return (
    <Pressable
      onPress={inactive ? undefined : onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: inactive, busy: loading }}
      testID={testID}
      className={`items-center justify-center rounded-full ${dims.box} ${style.box} ${
        disabled ? 'opacity-40' : ''
      } ${className}`}
    >
      {loading ? (
        <ActivityIndicator color={resolveTone(style.tone)} />
      ) : (
        <Icon icon={icon} size={dims.icon} tone={style.tone} />
      )}
    </Pressable>
  );
}
