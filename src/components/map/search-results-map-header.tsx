import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  Platform,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Maximize2, X } from 'lucide-react-native';
import { RouteMapLite } from '@/components/map/route-map-lite';
import { GoongInteractiveMap } from '@/components/map/goong-interactive-map';
import { useComputedRoute } from '@/hooks/use-computed-route';
import type { MapLocation } from '@/constants/map-locations';
import type { MapPadding } from '@/lib/map-viewport';
import { colors } from '@/theme/colors';

/** MapLibre chỉ mount khi mở modal — full polyline, bám đường như web Thổ Địa. */
const SearchResultsFullRouteMap = React.memo(function SearchResultsFullRouteMap({
  origin,
  destination,
}: {
  origin: MapLocation;
  destination: MapLocation;
}) {
  const computed = useComputedRoute(origin, destination, true, 500);
  const center = useMemo(
    () => ({
      latitude: (origin.latitude + destination.latitude) / 2,
      longitude: (origin.longitude + destination.longitude) / 2,
    }),
    [origin, destination],
  );
  const markers = useMemo(() => {
    const routeStart = computed.polyline[0] ?? origin;
    const routeEnd = computed.polyline[computed.polyline.length - 1] ?? destination;
    return [
      {
        ...origin,
        latitude: routeStart.latitude,
        longitude: routeStart.longitude,
        color: colors.primary,
        role: 'origin' as const,
        title: 'Điểm đón',
      },
      {
        ...destination,
        latitude: routeEnd.latitude,
        longitude: routeEnd.longitude,
        color: colors.danger,
        role: 'destination' as const,
        title: 'Điểm đến',
      },
    ];
  }, [origin, destination, computed.polyline]);

  if (computed.loading && computed.polyline.length < 2) {
    return (
      <View style={styles.mapLoading}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.mapLoadingText}>Đang tải lộ trình bám đường…</Text>
      </View>
    );
  }

  return (
    <GoongInteractiveMap
      center={center}
      polyline={computed.polyline}
      markers={markers}
      mapVariant="full"
      interactive
      locationEnabled={false}
      fitPadding={{ top: 12, bottom: 32, left: 40, right: 40 }}
      isEstimatedRoute={computed.isEstimated}
      style={styles.fullMap}
    />
  );
});

type Props = {
  height: number;
  fitPadding: MapPadding;
  origin: MapLocation;
  destination: MapLocation;
  sheetIndex: number;
};

/**
 * Grab/Be-style: schematic route only on search results (no MapLibre tiles = smooth on emulator).
 */
export const SearchResultsMapHeader = React.memo(function SearchResultsMapHeader({
  height,
  origin,
  destination,
  sheetIndex,
}: Props) {
  const [fullMapOpen, setFullMapOpen] = useState(false);

  const openStreetMap = () => {
    const url = `https://www.google.com/maps/dir/?api=1&origin=${origin.latitude},${origin.longitude}&destination=${destination.latitude},${destination.longitude}&travelmode=driving`;
    Linking.openURL(url).catch(() => {});
  };

  if (sheetIndex >= 2 || height < 48) {
    return <View style={[styles.collapsed, { height: Math.max(height, 8) }]} />;
  }

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Xem lộ trình"
        onPress={() => setFullMapOpen(true)}
        style={{ height }}
      >
        <RouteMapLite origin={origin} destination={destination} height={height} />
        <View style={styles.expandChip} pointerEvents="none">
          <Maximize2 size={14} color={colors.primary} />
          <Text style={styles.expandText}>Xem lộ trình</Text>
        </View>
      </Pressable>

      <Modal
        visible={fullMapOpen}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setFullMapOpen(false)}
        statusBarTranslucent={Platform.OS === 'android'}
      >
        <SafeAreaView style={styles.fullRoot} edges={['top', 'bottom']} collapsable={false}>
          <View style={styles.fullToolbar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Đóng"
              onPress={() => setFullMapOpen(false)}
              hitSlop={12}
              style={styles.closeBtn}
            >
              <X size={22} color={colors.text} />
            </Pressable>
            <View style={styles.fullTitleWrap}>
              <Text style={styles.fullTitle}>Lộ trình tìm kiếm</Text>
              <Text style={styles.fullSubtitle}>Lộ trình bám đường (Goong + polyline đầy đủ)</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Mở lộ trình trên Google Maps"
              onPress={openStreetMap}
              hitSlop={8}
              style={styles.mapsLinkBtn}
            >
              <Text style={styles.mapsLinkText}>Maps</Text>
            </Pressable>
          </View>
          <View style={styles.fullMapHost}>
            {fullMapOpen ? (
              <SearchResultsFullRouteMap origin={origin} destination={destination} />
            ) : null}
          </View>
        </SafeAreaView>
      </Modal>
    </>
  );
});

const styles = StyleSheet.create({
  collapsed: {
    width: '100%',
    backgroundColor: colors.canvas,
  },
  expandChip: {
    position: 'absolute',
    bottom: 12,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.white,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  expandText: { fontSize: 12, fontWeight: '600', color: colors.primary },
  fullRoot: { flex: 1, backgroundColor: colors.white },
  fullToolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingBottom: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderStrong,
  },
  closeBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullTitleWrap: { flex: 1, paddingRight: 8 },
  fullTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  fullSubtitle: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  mapsLinkBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: colors.primarySoft,
  },
  mapsLinkText: { fontSize: 12, fontWeight: '700', color: colors.primary },
  fullMapHost: { flex: 1, minHeight: 200 },
  fullMap: { flex: 1 },
  mapLoading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.canvas,
    gap: 12,
  },
  mapLoadingText: { fontSize: 13, color: colors.textMuted },
});
