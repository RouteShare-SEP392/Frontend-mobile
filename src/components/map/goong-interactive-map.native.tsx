/* eslint-disable @typescript-eslint/no-require-imports -- Native SDK imports must stay behind the Expo Go guard. */
import React from 'react';
import { Text, View } from 'react-native';
import type { GoongMapProps } from './goong-map.types';
import { isExpoGo } from '@/utils/runtime-app';
export const GoongInteractiveMap = React.memo(function GoongInteractiveMap(props: GoongMapProps) {
  if (isExpoGo())
    return (
      <View>
        <Text>Vui lòng mở bản development build để sử dụng bản đồ Goong.</Text>
      </View>
    );
  // Keep the native SDK behind the Expo Go guard, including its module evaluation.
  const { GoongMapLibreMap } =
    require('./goong-maplibre-map.native') as typeof import('./goong-maplibre-map.native');
  return <GoongMapLibreMap {...props} />;
});
