import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import { GoongInteractiveMap } from '@/components/map/goong-interactive-map';
import { GoongMapMarker } from '@/components/map/goong-map.types';
import { colors, mapColors } from '@/theme/colors';

type EmbedConfig = {
  center: { latitude: number; longitude: number };
  zoom?: number;
  markers?: GoongMapMarker[];
  polyline?: { latitude: number; longitude: number }[];
  interactive?: boolean;
};

function postToNative(message: Record<string, unknown>) {
  if (typeof window === 'undefined') return;
  const bridge = (
    window as Window & { ReactNativeWebView?: { postMessage: (data: string) => void } }
  ).ReactNativeWebView;
  bridge?.postMessage(JSON.stringify(message));
}

declare global {
  interface Window {
    __setMapConfig?: (config: EmbedConfig) => void;
  }
}

export default function MapEmbedScreen() {
  const { data } = useLocalSearchParams<{ data?: string }>();
  const [config, setConfig] = useState<EmbedConfig | null>(() => {
    if (!data) return null;
    try {
      return JSON.parse(decodeURIComponent(data)) as EmbedConfig;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    window.__setMapConfig = (next) => {
      setConfig(next);
      postToNative({ type: 'ready' });
    };

    postToNative({ type: 'embed-ready' });

    return () => {
      delete window.__setMapConfig;
    };
  }, []);

  if (!config?.center) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.border,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator color={mapColors.route} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <GoongInteractiveMap
        center={config.center}
        zoom={config.zoom ?? 12}
        markers={config.markers ?? []}
        polyline={config.polyline ?? []}
        interactive={config.interactive ?? true}
        onMapPress={(latitude, longitude) => {
          postToNative({ type: 'press', latitude, longitude });
        }}
      />
    </View>
  );
}
