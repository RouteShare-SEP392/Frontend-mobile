import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { semantic } from '@/theme/tokens';

type Props = {
  size?: number;
  motion?: 'none' | 'entrance' | 'working';
};

export function AssistantMark({ size = 32, motion = 'none' }: Props) {
  const drift = useRef(new Animated.Value(0)).current;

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
        Animated.timing(drift, { toValue: 1, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(drift, { toValue: 0, duration: 460, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]);
      animation = motion === 'working' ? Animated.loop(cycle) : cycle;
      animation.start();
    };
    let preferenceChanged = false;
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', reduced => {
      preferenceChanged = true;
      updateMotion(reduced);
    });
    void AccessibilityInfo.isReduceMotionEnabled().then(reduced => {
      if (!preferenceChanged) updateMotion(reduced);
    }).catch(() => {});
    return () => {
      active = false;
      subscription.remove();
      stop();
    };
  }, [drift, motion]);

  return (
    <Animated.View accessible={false} pointerEvents="none" style={{
      transform: [{ translateY: drift.interpolate({ inputRange: [0, 1], outputRange: [0, -3] }) }],
    }}>
      <Svg width={size} height={size} viewBox="0 0 40 40">
        <Circle cx={20} cy={20} r={19} fill={semantic['primary-soft']} />
        <Path d="M18 7C11.4 7 7 11.8 7 17.7c0 6.5 6.1 11.1 10 14.1a1.7 1.7 0 0 0 2 0c3.9-3 10-7.6 10-14.1C29 11.8 24.6 7 18 7Z" fill={semantic.primary} />
        <Path d="M13.6 16v1.6m8.8-1.6v1.6m-6.7 3.6c1.4 1.5 3.2 1.5 4.6 0" stroke={semantic['on-primary']} strokeWidth={1.8} strokeLinecap="round" fill="none" />
        <Path d="M30.4 4.8c.6 3.1 1.3 3.8 4.3 4.4-3 .6-3.7 1.4-4.3 4.4-.6-3-1.4-3.8-4.4-4.4 3-.6 3.8-1.3 4.4-4.4Z" fill={semantic.primary} />
      </Svg>
    </Animated.View>
  );
}
