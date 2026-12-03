import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { art, semantic } from '@/theme/tokens';
import { colors } from '@/theme/colors';

export function WalletCoin({ size = 18 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      <Defs>
        <LinearGradient id="coinFace" x1="0%" y1="0%" x2="85%" y2="100%">
          <Stop offset="0%" stopColor={art.paper} />
          <Stop offset="40%" stopColor={art['amber-hi']} />
          <Stop offset="100%" stopColor={art.amber} />
        </LinearGradient>
      </Defs>
      <Circle cx={12} cy={13} r={10} fill={art['amber-lo']} />
      <Circle cx={12} cy={11.5} r={10} fill={art.amber} />
      <Circle cx={12} cy={11.5} r={8} fill="url(#coinFace)" />
      <Path
        d="M9 16V8h3a2.2 2.2 0 1 1 0 4.4H9m3 0 3 3.6"
        fill="none"
        stroke={art['amber-lo']}
        strokeWidth={1.7}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function WalletMovementIcon({ incoming, size = 24 }: { incoming: boolean; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28" accessible={false}>
      <Circle
        cx={14}
        cy={14}
        r={14}
        fill={incoming ? semantic['success-soft'] : colors.dangerSoft}
      />
      <Path
        d={incoming ? 'M19 9 9 19m0-7v7h7' : 'M9 19 19 9m-7 0h7v7'}
        stroke={incoming ? semantic.success : colors.dangerStrong}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}
