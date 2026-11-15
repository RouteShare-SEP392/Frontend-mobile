/**
 * Branded RouteShare loading graphic: animated car driving along a route
 * toward a 3D isometric destination pin (matching `uber-tile-icon` style).
 */
import React, { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, View } from 'react-native';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { colors } from '@/theme/colors';

const TRACK_WIDTH = 176;
const CAR_WIDTH = 28;
const CAR_HEIGHT = 18;
const CAR_END_X = TRACK_WIDTH - CAR_WIDTH - 24;

function RouteCarSvg() {
  return (
    <Svg width={CAR_WIDTH} height={CAR_HEIGHT} viewBox="0 0 40 24" fill="none">
      <Path
        d="M5 14L8.5 7.5C9.3 6 10.8 5 12.5 5H24.5C26.1 5 27.6 5.9 28.4 7.3L31.5 12.5H34.5C36.4 12.5 38 14.1 38 16V17.5C38 18.3 37.3 19 36.5 19H34C34 20.9 32.4 22.5 30.5 22.5C28.6 22.5 27 20.9 27 19H14C14 20.9 12.4 22.5 10.5 22.5C8.6 22.5 7 20.9 7 19H4.5C3.7 19 3 18.3 3 17.5V15.5C3 14.7 3.9 14 5 14Z"
        fill={colors.primary}
      />
      <Path d="M11 7.5H23.5L26.5 12H9L11 7.5Z" fill={colors.accent} />
      <Circle cx={10.5} cy={19} r={2.6} fill={colors.textStrong} />
      <Circle cx={30.5} cy={19} r={2.6} fill={colors.textStrong} />
    </Svg>
  );
}

function DestinationPinSvg() {
  return (
    <Svg width={26} height={30} viewBox="0 0 28 32" fill="none">
      <Path
        d="M16.2 4.4C20.2 5.2 22.8 8.8 22.2 13C21.7 16.5 16.4 24.4 14.5 26.8L12.3 25.9C13.6 23.2 18.6 15.8 19.1 12.6C19.6 9.3 17.5 6.3 14.2 5.4L16.2 4.4Z"
        fill={colors.primaryDark}
      />
      <Path
        d="M13.2 4.2C8.6 4.2 5.2 7.8 5.2 12.1C5.2 16.8 11.4 24.4 13.2 26.4C15 24.4 20.6 16.8 20.6 12.1C20.6 7.8 17.4 4.2 13.2 4.2Z"
        fill={colors.primary}
      />
      <Ellipse cx={13} cy={11.8} rx={3.2} ry={3.4} fill={colors.white} />
    </Svg>
  );
}

export function RouteLoadingGraphic() {
  const [driveProgress] = useState(() => new Animated.Value(0));
  const [bounceProgress] = useState(() => new Animated.Value(0));
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted) setReduceMotion(Boolean(enabled));
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      driveProgress.setValue(0.6);
      bounceProgress.setValue(0);
      return;
    }

    driveProgress.setValue(0);
    bounceProgress.setValue(0);

    const driveLoop = Animated.loop(
      Animated.timing(driveProgress, {
        toValue: 1,
        duration: 2400,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: true,
      }),
    );

    const bounceLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(bounceProgress, {
          toValue: 1,
          duration: 350,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(bounceProgress, {
          toValue: 0,
          duration: 350,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    driveLoop.start();
    bounceLoop.start();

    return () => {
      driveLoop.stop();
      bounceLoop.stop();
    };
  }, [reduceMotion, driveProgress, bounceProgress]);

  const carTranslateX = driveProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, CAR_END_X],
  });

  const carOpacity = reduceMotion
    ? 1
    : driveProgress.interpolate({
        inputRange: [0, 0.12, 0.82, 1],
        outputRange: [0, 1, 1, 0],
      });

  const carTranslateY = bounceProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -1.5],
  });

  const trackTranslateX = driveProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [-TRACK_WIDTH, 0],
  });

  return (
    <View style={{ width: TRACK_WIDTH, paddingTop: 22 }}>
      <Animated.View
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: CAR_WIDTH,
          height: CAR_HEIGHT,
          opacity: carOpacity,
          transform: [{ translateX: carTranslateX }, { translateY: carTranslateY }],
        }}
      >
        <RouteCarSvg />
      </Animated.View>

      <View
        style={{
          height: 4,
          borderRadius: 999,
          backgroundColor: colors.primaryBorder,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <View
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            bottom: 0,
            borderRadius: 999,
            overflow: 'hidden',
          }}
        >
          <Animated.View
            style={{
              width: TRACK_WIDTH,
              height: '100%',
              backgroundColor: colors.primary,
              borderRadius: 999,
              transform: [{ translateX: trackTranslateX }],
            }}
          />
        </View>

        <View
          style={{
            width: 12,
            height: 12,
            borderRadius: 6,
            backgroundColor: colors.primary,
            borderWidth: 2.5,
            borderColor: colors.surface,
            zIndex: 2,
          }}
        />

        <View style={{ marginTop: -18, marginRight: -13, zIndex: 3 }}>
          <DestinationPinSvg />
        </View>
      </View>
    </View>
  );
}
