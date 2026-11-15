import React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { map, semantic, type MapToken, type SemanticToken } from '@/theme/tokens';

export const ICON_SIZES = { xs: 14, sm: 16, md: 20, lg: 24, xl: 32, '2xl': 48, '3xl': 72 } as const;
export type IconSize = keyof typeof ICON_SIZES;
/** Semantic token name, or a map role prefixed with "map-" (e.g. "map-pickup"). */
export type IconTone = SemanticToken | `map-${MapToken}`;

export function resolveTone(tone: IconTone): string {
  return tone.startsWith('map-') ? map[tone.slice(4) as MapToken] : semantic[tone as SemanticToken];
}

interface IconProps {
  icon: LucideIcon;
  size?: IconSize;
  tone?: IconTone;
  /** Fill the glyph with the same tone (stars, map pins). */
  filled?: boolean;
  strokeWidth?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * The only way screens render lucide icons: fixed size scale and semantic
 * colour tokens, so icon sizing and colour stay consistent across the app.
 */
export function Icon({
  icon: Glyph,
  size = 'md',
  tone = 'ink',
  filled = false,
  strokeWidth = 2,
  style,
}: IconProps) {
  const color = resolveTone(tone);
  return (
    <Glyph
      size={ICON_SIZES[size]}
      color={color}
      fill={filled ? color : 'transparent'}
      strokeWidth={strokeWidth}
      style={style}
    />
  );
}
