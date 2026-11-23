import Svg, { Path } from 'react-native-svg';
import { colors } from '@/theme/colors';

export function EnrollmentModeIcon({ automatic }: { automatic: boolean }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" accessible={false}>
      <Path
        d={
          automatic
            ? 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm2-2v4m10-4v4M3 10h18m-13 5 2.5 2.5L16 13'
            : 'M6 10a6 6 0 0 1 12 0v4l2 3H4l2-3v-4Zm4 10a2 2 0 0 0 4 0M4 5 2 8m18-3 2 3'
        }
        fill="none"
        stroke={colors.primary}
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
