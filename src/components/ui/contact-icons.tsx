import Svg, { Path } from 'react-native-svg';
import { colors } from '@/theme/colors';

export function ChatBubbleIcon() {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24">
      <Path
        d="M6 3h12a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4h-5l-4 3v-3H6a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Z"
        fill={colors.white}
        stroke={colors.primary}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <Path d="M7 9h10M7 13h7" stroke={colors.primary} strokeWidth={1.5} strokeLinecap="round" />
    </Svg>
  );
}
