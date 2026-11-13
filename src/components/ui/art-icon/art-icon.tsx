import React, { useId } from 'react';
import Svg, { Defs, Ellipse, LinearGradient, RadialGradient, Stop } from 'react-native-svg';
import { art } from '@/theme/tokens';
import { ART_SHAPES, type ArtHue, type ArtIconName } from './art-icon-shapes';

export const ART_ICON_SIZES = { sm: 32, md: 44, lg: 56, xl: 72, '2xl': 96 } as const;
export type ArtIconSize = keyof typeof ART_ICON_SIZES;

const HUES: ArtHue[] = ['green', 'lime', 'amber', 'blue', 'red', 'paper', 'glass'];

interface ArtIconProps {
  name: ArtIconName;
  size?: ArtIconSize;
  /** Hide the soft ground shadow (e.g. when the icon sits on a coloured tile). */
  shadow?: boolean;
  accessibilityLabel?: string;
}

/**
 * Original 2.5D illustrated icons (chunky extruded shapes, soft gradients, gloss
 * highlight, ground shadow). Style inspired by super-app service grids; artwork
 * is RouteShare's own. Colours come only from the `art` layer in tokens.js.
 * Use for service tiles, empty states and onboarding — UI controls keep <Icon>.
 */
export function ArtIcon({ name, size = 'lg', shadow = true, accessibilityLabel }: ArtIconProps) {
  // useId() returns ":r0:"; colons break url(#…) on web, so keep [A-Za-z0-9-] only.
  const uid = `art${useId().replace(/[^A-Za-z0-9]/g, '')}`;
  const fill = (hue: ArtHue) => `url(#${uid}-${hue})`;
  const px = ART_ICON_SIZES[size];
  const Shape = ART_SHAPES[name];

  return (
    <Svg
      width={px}
      height={px}
      viewBox="0 0 64 64"
      // Only pass a11y props when labelled: on web `accessible={false}` leaks to the DOM.
      {...(accessibilityLabel ? { accessible: true, accessibilityLabel } : {})}
    >
      <Defs>
        {HUES.map((hue) => (
          <LinearGradient key={hue} id={`${uid}-${hue}`} x1="0.15" y1="0" x2="0.85" y2="1">
            <Stop offset="0" stopColor={art[`${hue}-hi`]} />
            <Stop offset="0.55" stopColor={art[hue]} />
            <Stop offset="1" stopColor={art[hue]} />
          </LinearGradient>
        ))}
        <RadialGradient id={`${uid}-shadow`} cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor={art.shadow} stopOpacity={0.28} />
          <Stop offset="1" stopColor={art.shadow} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      {shadow ? <Ellipse cx={32} cy={57} rx={23} ry={4.5} fill={`url(#${uid}-shadow)`} /> : null}
      <Shape fill={fill} />
    </Svg>
  );
}

export type { ArtIconName };
