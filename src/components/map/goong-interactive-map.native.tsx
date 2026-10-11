import React from 'react';
import { Text, View } from 'react-native';
import { GoongMapLibreMap } from './goong-maplibre-map.native';
import type { GoongMapProps } from './goong-map.types';
import { isExpoGo } from '@/utils/runtime-app';
export const GoongInteractiveMap = React.memo(function GoongInteractiveMap(props: GoongMapProps) {
  if (isExpoGo())
    return (
      <View>
        <Text>Vui lòng mở bản development build để sử dụng bản đồ Goong.</Text>
      </View>
    );
  return <GoongMapLibreMap {...props} />;
});
