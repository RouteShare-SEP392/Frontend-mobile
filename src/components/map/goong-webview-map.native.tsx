import React, { useCallback, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, View, ViewStyle } from 'react-native';
import WebView, { WebViewMessageEvent } from 'react-native-webview';

import { GoongExpoGoMap } from '@/components/map/goong-expo-go-map.native';
import { GoongMapMarker } from '@/components/map/goong-map.types';
import { getGoongMaptilesKey, getGoongStyleUrl } from '@/constants/map-tiles';
import { getMetroEmbedBaseUrl } from '@/utils/metro-host';
import { simplifyPolyline } from '@/utils/simplify-polyline';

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

function buildWebViewConfig(props: Props, apiKey: string, styleUrl: string) {
  return {
    apiKey,
    styleUrl,
    center: [props.center.longitude, props.center.latitude],
    zoom: props.zoom ?? 12,
    markers: (props.markers ?? []).map((m) => ({
      lng: m.longitude,
      lat: m.latitude,
      color: m.color,
      label: m.label ?? '',
    })),
    polyline: simplifyPolyline(props.polyline ?? []).map((p) => ({
      lng: p.longitude,
      lat: p.latitude,
    })),
    interactive: props.interactive ?? true,
  };
}

/**
 * Goong map in WebView via lightweight static HTML on Metro (public/goong-map.html).
 * Requires Metro + adb reverse tcp:8081 tcp:8081.
 */
export function GoongWebViewMap(props: Props) {
  const {
    height,
    center,
    zoom = 12,
    markers = [],
    polyline = [],
    interactive = true,
    onMapPress,
    style,
  } = props;

  const apiKey = getGoongMaptilesKey();
  const styleUrl = getGoongStyleUrl();
  const webViewRef = useRef<WebView>(null);
  const [useFallbackMap, setUseFallbackMap] = useState(false);
  const [embedReady, setEmbedReady] = useState(false);

  const mapUri = useMemo(() => `${getMetroEmbedBaseUrl()}/goong-map.html`, []);

  const webConfig = useMemo(
    () => buildWebViewConfig(props, apiKey, styleUrl),
    [apiKey, styleUrl, center.latitude, center.longitude, zoom, markers, polyline, interactive],
  );

  const mapConfigKey = useMemo(() => JSON.stringify(webConfig), [webConfig]);

  const pushConfigToWebView = useCallback(() => {
    const script = `
      (function () {
        if (window.__setMapConfig) {
          window.__setMapConfig(${JSON.stringify(webConfig)});
        }
      })();
      true;
    `;
    webViewRef.current?.injectJavaScript(script);
  }, [webConfig]);

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const data = JSON.parse(event.nativeEvent.data) as {
        type?: string;
        latitude?: number;
        longitude?: number;
        message?: string;
      };

      if (data.type === 'embed-ready') {
        setEmbedReady(true);
        pushConfigToWebView();
        return;
      }

      if (data.type === 'error') {
        console.warn('[GoongWebViewMap]', data.message ?? 'unknown map error');
        return;
      }

      if (data.type === 'press' && onMapPress && data.latitude != null && data.longitude != null) {
        onMapPress(data.latitude, data.longitude);
      }
    } catch {
      // ignore malformed messages
    }
  };

  if (!apiKey) {
    return null;
  }

  if (useFallbackMap) {
    return (
      <GoongExpoGoMap
        height={height}
        center={center}
        zoom={zoom}
        markers={markers}
        polyline={polyline}
        interactive={interactive}
        onMapPress={onMapPress}
        style={style}
      />
    );
  }

  return (
    <View
      style={[styles.wrapper, height != null ? { height } : { flex: 1 }, style]}
      collapsable={false}
    >
      <WebView
        ref={webViewRef}
        key={mapConfigKey}
        source={{ uri: mapUri }}
        style={StyleSheet.absoluteFill as object}
        onMessage={handleMessage}
        onLoadEnd={() => {
          if (embedReady) pushConfigToWebView();
        }}
        onError={() => setUseFallbackMap(true)}
        onHttpError={() => setUseFallbackMap(true)}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        scrollEnabled={false}
        bounces={false}
        overScrollMode="never"
        setBuiltInZoomControls={false}
        mixedContentMode="always"
        androidLayerType="hardware"
        cacheEnabled={false}
        startInLoadingState
        renderLoading={() => (
          <View style={[styles.wrapper, styles.loading]}>
            <ActivityIndicator color="#059669" />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: '#e5e7eb',
  },
  loading: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
