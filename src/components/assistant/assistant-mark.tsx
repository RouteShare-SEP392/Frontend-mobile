import React, { useEffect, useId, useState } from 'react';
import { AccessibilityInfo, Animated, Easing } from 'react-native';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { semantic } from '@/theme/tokens';

type Props = {
  size?: number;
  motion?: 'none' | 'entrance' | 'working';
};

export function AssistantMark({ size = 32, motion = 'none' }: Props) {
  const [drift] = useState(() => new Animated.Value(0));
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');

  useEffect(() => {
    if (motion === 'none') return;
    let active = true;
    let animation: Animated.CompositeAnimation | undefined;
    const stop = () => {
      animation?.stop();
      drift.setValue(0);
    };
    const updateMotion = (reduced: boolean) => {
      if (!active) return;
      stop();
      if (reduced) return;
      const cycle = Animated.sequence([
        Animated.timing(drift, {
          toValue: 1,
          duration: 320,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(drift, {
          toValue: 0,
          duration: 460,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]);
      animation = motion === 'working' ? Animated.loop(cycle) : cycle;
      animation.start();
    };
    let preferenceChanged = false;
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (reduced) => {
      preferenceChanged = true;
      updateMotion(reduced);
    });
    void AccessibilityInfo.isReduceMotionEnabled()
      .then((reduced) => {
        if (!preferenceChanged) updateMotion(reduced);
      })
      .catch(() => {});
    return () => {
      active = false;
      subscription.remove();
      stop();
    };
  }, [drift, motion]);

  return (
    <Animated.View
      accessible={false}
      pointerEvents="none"
      style={{
        transform: [
          { translateY: drift.interpolate({ inputRange: [0, 1], outputRange: [0, -3] }) },
        ],
      }}
    >
      <Svg width={size} height={size} viewBox="0 0 40 40">
        <Defs>
          <LinearGradient id={`shell${id}`} x1="10%" y1="0%" x2="85%" y2="100%">
            <Stop offset="0" stopColor={semantic.assistantHighlight} />
            <Stop offset="0.48" stopColor={semantic.assistantShell} />
            <Stop offset="1" stopColor={semantic.assistantShade} />
          </LinearGradient>
          <LinearGradient id={`visor${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0" stopColor={semantic.assistantVisor} />
            <Stop offset="1" stopColor={semantic.assistantVisorDark} />
          </LinearGradient>
        </Defs>
        <Ellipse cx={20} cy={35.5} rx={12} ry={2} fill={semantic.assistantShadow} opacity={0.19} />
        <Path
          d="M20 10V6"
          stroke={semantic.assistantAntenna}
          strokeWidth={2}
          strokeLinecap="round"
        />
        <Circle cx={20} cy={5} r={2.6} fill={semantic.assistantLight} />
        <Rect x={3} y={18} width={34} height={9} rx={4.5} fill={semantic.assistantSide} />
        <Rect x={6} y={10} width={28} height={24} rx={9} fill={`url(#shell${id})`} />
        <Path
          d="M10 16c1-2 3-3 6-3h8"
          stroke={semantic.assistantHighlight}
          strokeWidth={1.4}
          strokeLinecap="round"
          fill="none"
        />
        <Rect x={9.5} y={17} width={21} height={13} rx={5} fill={`url(#visor${id})`} />
        <Path
          d="M15 21v2m10-2v2m-7 2.5q2 2 4 0"
          stroke={semantic.assistantFace}
          strokeWidth={1.8}
          strokeLinecap="round"
          fill="none"
        />
      </Svg>
    </Animated.View>
  );
}
