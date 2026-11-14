/**
 * Full-bleed welcome backdrop: the team's own road photo (assets/images/welcome.jpg)
 * cropped like `cover`, with a scrim so white text and buttons stay legible
 * over the bright sky and the grey asphalt.
 */
import React from 'react';
import { Image, StyleSheet, View, useWindowDimensions } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { colors } from '@/theme/colors';

const PHOTO = require('../../../assets/images/welcome.jpg');

export function WelcomeHero() {
  const { width, height } = useWindowDimensions();
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Image
        source={PHOTO}
        style={{ position: 'absolute', top: 0, left: 0, width, height }}
        resizeMode="cover"
      />
      <Svg
        width="100%"
        height="100%"
        style={StyleSheet.absoluteFill}
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <Defs>
          <LinearGradient id="welcomeScrim" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.black} stopOpacity="0.55" />
            <Stop offset="0.42" stopColor={colors.black} stopOpacity="0.18" />
            <Stop offset="0.6" stopColor={colors.black} stopOpacity="0.25" />
            <Stop offset="1" stopColor={colors.black} stopOpacity="0.88" />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100" height="100" fill="url(#welcomeScrim)" />
      </Svg>
    </View>
  );
}
