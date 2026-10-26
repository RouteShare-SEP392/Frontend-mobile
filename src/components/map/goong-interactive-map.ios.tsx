import React from 'react';

import { GoongExpoGoMap } from '@/components/map/goong-expo-go-map.native';

import { GoongMapLibreMap } from '@/components/map/goong-maplibre-map.native';

import { isExpoGo } from '@/utils/runtime-app';

type Props = import('./goong-map.types').GoongMapProps;

export const GoongInteractiveMap = React.memo(function GoongInteractiveMap(props: Props) {
  if (isExpoGo()) {
    return <GoongExpoGoMap {...props} />;
  }

  return <GoongMapLibreMap {...props} />;
});
