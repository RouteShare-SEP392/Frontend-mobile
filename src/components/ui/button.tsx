import React, { type ReactNode } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { Icon, resolveTone, type IconTone } from './icon';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';

/** Box and pressed-state classes per variant; pressed uses a deeper token, not ad-hoc opacity. */
export const BUTTON_VARIANTS: Record<ButtonVariant, { box: string; text: string; tone: IconTone }> =
  {
    primary: {
      box: 'bg-primary active:bg-primary-strong',
      text: 'text-on-primary',
      tone: 'on-primary',
    },
    secondary: {
      box: 'bg-primary-soft active:bg-primary-border',
      text: 'text-primary',
      tone: 'primary',
    },
    outline: {
      box: 'bg-surface border border-border-strong active:bg-surface-muted',
      text: 'text-ink',
      tone: 'ink',
    },
    ghost: { box: 'bg-transparent active:bg-surface-muted', text: 'text-primary', tone: 'primary' },
    danger: {
      box: 'bg-danger active:bg-danger-strong',
      text: 'text-on-primary',
      tone: 'on-primary',
    },
  };

const SIZES: Record<ButtonSize, { box: string; text: string }> = {
  sm: { box: 'min-h-9 px-3 py-1 rounded-lg', text: 'text-sm' },
  md: { box: 'min-h-11 px-4 py-1.5 rounded-xl', text: 'text-[15px]' },
  lg: { box: 'min-h-[52px] px-5 py-2 rounded-xl', text: 'text-base' },
  /** Sticky bottom CTAs (one-handed primary action). */
  xl: { box: 'min-h-14 px-5 py-2 rounded-2xl', text: 'text-base' },
};

export interface ButtonProps {
  children: ReactNode;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: LucideIcon;
  rightIcon?: LucideIcon;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  /** Layout-only classes from the caller (margins, flex). Colours come from `variant`. */
  className?: string;
  accessibilityLabel?: string;
  testID?: string;
}

/** Shared action button. Screens use this instead of Pressable + ActivityIndicator. */
export function Button({
  children,
  onPress,
  variant = 'primary',
  size = 'md',
  leftIcon,
  rightIcon,
  loading = false,
  disabled = false,
  fullWidth = false,
  className = '',
  accessibilityLabel,
  testID,
}: ButtonProps) {
  const style = BUTTON_VARIANTS[variant];
  const dims = SIZES[size];
  const inactive = disabled || loading;
  const label = typeof children === 'string' ? children : undefined;

  return (
    <Pressable
      onPress={inactive ? undefined : onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: inactive, busy: loading }}
      testID={testID}
      className={`flex-row items-center justify-center ${dims.box} ${style.box} ${
        fullWidth ? 'w-full' : ''
      } ${disabled ? 'opacity-40' : ''} ${className}`}
    >
      {/* Keep the label in the layout while loading so the button never changes size. */}
      <View className={`min-w-0 shrink flex-row items-center ${loading ? 'opacity-0' : ''}`}>
        {leftIcon ? <Icon icon={leftIcon} size="sm" tone={style.tone} /> : null}
        <Text
          className={`shrink text-center font-semibold ${dims.text} ${style.text} ${leftIcon ? 'ml-2' : ''} ${
            rightIcon ? 'mr-2' : ''
          }`}
        >
          {children}
        </Text>
        {rightIcon ? <Icon icon={rightIcon} size="sm" tone={style.tone} /> : null}
      </View>
      {loading ? (
        <View className="absolute inset-0 items-center justify-center">
          <ActivityIndicator color={resolveTone(style.tone)} testID="button-spinner" />
        </View>
      ) : null}
    </Pressable>
  );
}
