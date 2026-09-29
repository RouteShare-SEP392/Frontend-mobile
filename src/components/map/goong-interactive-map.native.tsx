import React from 'react';

import { ViewStyle } from 'react-native';

import { GoongExpoGoMap } from '@/components/map/goong-expo-go-map.native';

import { GoongMapLibreMap } from '@/components/map/goong-maplibre-map.native';

import { GoongMapMarker } from '@/components/map/goong-map.types';

import { isExpoGo } from '@/utils/runtime-app';

interface Props {
  height?: number;

  center: { latitude: number; longitude: number };

  zoom?: number;

  markers?: GoongMapMarker[];

  polyline?: { latitude: number; longitude: number }[];

  interactive?: boolean;

  onMapPress?: (latitude: number, longitude: number) => void;

  style?: ViewStyle;
}

export function GoongInteractiveMap(props: Props) {
  if (isExpoGo()) {
    return <GoongExpoGoMap {...props} />;
  }

  return <GoongMapLibreMap {...props} />;
}
