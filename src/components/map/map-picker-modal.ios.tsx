import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Platform,
  Animated,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MapView, { Region } from 'react-native-maps';
import { WebView } from 'react-native-webview';
import { useLazyQuery } from '@apollo/client/react';
import { ChevronLeft, LocateFixed, Navigation, ChevronUp, MapPin } from 'lucide-react-native';
import * as Location from 'expo-location';

import { HCMC_REGION, MapLocation } from '@/constants/map-locations';
import { getMapboxAccessToken, MAP_VIEW_BASE_PROPS } from '@/constants/map-tiles';
import { REVERSE_GEOCODE } from '@/graphql/queries/geocoding.queries';
import { MapZoomControls } from '@/components/map/map-zoom-controls';
import { MapboxTileLayer } from '@/components/map/mapbox-tile-layer';
import { VietnamTerritoryMarkers } from '@/components/map/vietnam-territory-markers';
import { generatePickerMapHtml } from '@/components/map/leaflet-html';

interface Props {
  visible: boolean;
  title: string;
  initialLocation?: MapLocation;
  onClose: () => void;
  onConfirm: (location: MapLocation) => void;
}

export function MapPickerModal({ visible, title, initialLocation, onClose, onConfirm }: Props) {
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView>(null);
  const webViewRef = useRef<WebView>(null);
  const token = getMapboxAccessToken();

  const [pin, setPin] = useState<MapLocation>(
    initialLocation ?? {
      label: 'Đang xác định vị trí...',
      latitude: HCMC_REGION.latitude,
      longitude: HCMC_REGION.longitude,
    },
  );
  const [resolving, setResolving] = useState(false);
  const [isMoving, setIsMoving] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Animation for Center Pin lifting when map is dragged
  const [pinLiftAnim] = useState(() => new Animated.Value(0));
  const [shadowScaleAnim] = useState(() => new Animated.Value(1));

  const [reverseGeocode] = useLazyQuery<any>(REVERSE_GEOCODE, { fetchPolicy: 'network-only' });

  const initialRegion: Region = useMemo(
    () => ({
      latitude: initialLocation?.latitude ?? HCMC_REGION.latitude,
      longitude: initialLocation?.longitude ?? HCMC_REGION.longitude,
      latitudeDelta: 0.015,
      longitudeDelta: 0.015,
    }),
    [initialLocation],
  );

  useEffect(() => {
    Animated.parallel([
      Animated.spring(pinLiftAnim, {
        toValue: isMoving ? -14 : 0,
        useNativeDriver: true,
        friction: 6,
        tension: 80,
      }),
      Animated.timing(shadowScaleAnim, {
        toValue: isMoving ? 0.65 : 1,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start();
  }, [isMoving, pinLiftAnim, shadowScaleAnim]);

  const resolveCoordinate = useCallback(
    async (latitude: number, longitude: number) => {
      setResolving(true);
      try {
        const { data } = await reverseGeocode({ variables: { latitude, longitude } });
        const place = data?.reverseGeocode;
        const shortLabel =
          place?.shortLabel || place?.label || `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
        setPin({
          label: shortLabel,
          latitude,
          longitude,
        });
      } catch {
        setPin({
          label: `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`,
          latitude,
          longitude,
        });
      } finally {
        setResolving(false);
      }
    },
    [reverseGeocode],
  );

  const handleWebViewMessage = useCallback(
    (event: any) => {
      try {
        const data = JSON.parse(event.nativeEvent.data);
        if (data.type === 'movestart') {
          setIsMoving(true);
        } else if (data.type === 'moveend') {
          setIsMoving(false);
          resolveCoordinate(data.latitude, data.longitude);
        }
      } catch {}
    },
    [resolveCoordinate],
  );

  const pickerHtml = useMemo(() => {
    if (Platform.OS !== 'android') return '';
    return generatePickerMapHtml({
      initialLocation: {
        latitude: initialLocation?.latitude ?? HCMC_REGION.latitude,
        longitude: initialLocation?.longitude ?? HCMC_REGION.longitude,
      },
      token,
    });
  }, [initialLocation, token]);

  const handleMyLocation = useCallback(async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;

      const pos = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = pos.coords;

      if (Platform.OS === 'android') {
        webViewRef.current?.injectJavaScript(
          `window.setView && window.setView(${latitude}, ${longitude}, 16); true;`,
        );
      } else {
        mapRef.current?.animateToRegion(
          { latitude, longitude, latitudeDelta: 0.015, longitudeDelta: 0.015 },
          400,
        );
      }
      resolveCoordinate(latitude, longitude);
    } catch {}
  }, [resolveCoordinate]);

  const handleConfirm = () => {
    if (pin) {
      onConfirm(pin);
    }
    onClose();
  };

  const isDestination = title.toLowerCase().includes('đến') || title.toLowerCase().includes('trả');
  const confirmText = isDestination ? 'Xác nhận điểm đến' : 'Xác nhận điểm đón';
  const tooltipText = isDestination ? 'Điểm đến của bạn' : 'Điểm đón của bạn';

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.container}>
        {/* ── MAP COMPONENT ── */}
        {Platform.OS === 'android' ? (
          <WebView
            ref={webViewRef}
            style={StyleSheet.absoluteFill as object}
            originWhitelist={['*']}
            source={{ html: pickerHtml }}
            onMessage={handleWebViewMessage}
            scrollEnabled={false}
            javaScriptEnabled
            domStorageEnabled
            overScrollMode="never"
          />
        ) : (
          <MapView
            ref={mapRef}
            style={StyleSheet.absoluteFill as object}
            initialRegion={initialRegion}
            {...MAP_VIEW_BASE_PROPS}
            onRegionChange={() => setIsMoving(true)}
            onRegionChangeComplete={(region) => {
              setIsMoving(false);
              resolveCoordinate(region.latitude, region.longitude);
            }}
            showsUserLocation
            showsCompass={false}
            zoomEnabled
            scrollEnabled
            rotateEnabled={false}
            pitchEnabled={false}
            toolbarEnabled={false}
          >
            <MapboxTileLayer />
            <VietnamTerritoryMarkers />
          </MapView>
        )}

        {/* ── GRAB FIXED CENTER PIN ── */}
        <View style={styles.centerPinAnchor} pointerEvents="none">
          <View style={styles.tooltipPill}>
            <Text style={styles.tooltipText}>{tooltipText}</Text>
          </View>
          <View style={styles.tooltipArrow} />

          <Animated.View
            style={[styles.pinIconContainer, { transform: [{ translateY: pinLiftAnim }] }]}
          >
            <View style={styles.pinOuterCircle}>
              <View style={styles.pinInnerCircle} />
            </View>
            <View style={styles.pinNeedle} />
          </Animated.View>

          <Animated.View
            style={[styles.pinShadowDot, { transform: [{ scale: shadowScaleAnim }] }]}
          />
        </View>

        {/* ── FLOATING TOP HEADER ── */}
        <View style={[styles.floatingHeader, { top: insets.top + 8 }]}>
          <TouchableOpacity
            onPress={onClose}
            style={styles.backBtn}
            accessibilityRole="button"
            accessibilityLabel="Quay lại"
          >
            <ChevronLeft size={24} color="#1A1F1C" />
          </TouchableOpacity>

          <View style={styles.headerTitlePill}>
            <Text style={styles.headerTitleText} numberOfLines={1}>
              {title}
            </Text>
          </View>

          <View style={styles.headerPlaceholder} />
        </View>

        {/* ── ZOOM CONTROLS (Top Right) ── */}
        <View style={[styles.zoomContainer, { top: insets.top + 64 }]}>
          <MapZoomControls
            mapRef={mapRef}
            onZoomIn={
              Platform.OS === 'android'
                ? () => {
                    webViewRef.current?.injectJavaScript('window.zoomIn && window.zoomIn(); true;');
                  }
                : undefined
            }
            onZoomOut={
              Platform.OS === 'android'
                ? () => {
                    webViewRef.current?.injectJavaScript(
                      'window.zoomOut && window.zoomOut(); true;',
                    );
                  }
                : undefined
            }
          />
        </View>

        <TouchableOpacity
          style={[styles.locateBtn, { top: insets.top + 76, left: 16, right: undefined }]}
          accessibilityRole="button"
          accessibilityLabel="Định vị"
          onPress={handleMyLocation}
          activeOpacity={0.85}
        >
          <LocateFixed size={22} color="#1F5C45" />
        </TouchableOpacity>

        {/* ── GRAB DRAGGABLE / COLLAPSIBLE BOTTOM SHEET ── */}
        <View
          style={[
            styles.bottomSheet,
            isCollapsed && styles.bottomSheetCollapsed,
            { paddingBottom: Math.max(insets.bottom, 16) },
          ]}
        >
          {/* Drag Handle Bar */}
          <TouchableOpacity
            style={styles.handleContainer}
            onPress={() => setIsCollapsed((prev) => !prev)}
            activeOpacity={0.7}
          >
            <View style={styles.handleBar} />
          </TouchableOpacity>

          {isCollapsed ? (
            /* Collapsed State: 1 Compact Line */
            <TouchableOpacity
              style={styles.collapsedRow}
              onPress={() => setIsCollapsed(false)}
              activeOpacity={0.8}
            >
              <MapPin size={18} color="#1F5C45" />
              <Text style={styles.collapsedAddressText} numberOfLines={1}>
                {pin.label}
              </Text>
              <View style={styles.expandPrompt}>
                <Text style={styles.expandPromptText}>Chi tiết</Text>
                <ChevronUp size={16} color="#1F5C45" />
              </View>
            </TouchableOpacity>
          ) : (
            /* Expanded Default State: Full Address Card + Big CTA */
            <View style={styles.sheetContent}>
              <View style={styles.addressSection}>
                <View style={styles.addressRow}>
                  <View style={[styles.targetDot, isDestination && styles.targetDotDest]} />
                  <View style={styles.addressTextContainer}>
                    <Text style={styles.addressMainTitle} numberOfLines={1}>
                      {pin.label}
                    </Text>
                    <Text style={styles.addressSubtitle} numberOfLines={1}>
                      {resolving
                        ? 'Đang xác định địa chỉ chính xác...'
                        : `${pin.latitude.toFixed(5)}, ${pin.longitude.toFixed(5)}`}
                    </Text>
                  </View>
                  {resolving && <ActivityIndicator size="small" color="#1F5C45" />}
                </View>
              </View>

              {/* Big Grab Confirmation Button */}
              <TouchableOpacity
                style={styles.confirmBtn}
                onPress={handleConfirm}
                activeOpacity={0.85}
              >
                <Navigation size={18} color="#ffffff" style={styles.confirmIcon} />
                <Text style={styles.confirmBtnText}>{confirmText}</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  /* Floating Header */
  floatingHeader: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 20,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.14,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  headerTitlePill: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 22,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
    maxWidth: 220,
  },
  headerTitleText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1F1C',
    textAlign: 'center',
  },
  headerPlaceholder: {
    width: 44,
  },
  /* Zoom Controls Container */
  zoomContainer: {
    position: 'absolute',
    right: 16,
    zIndex: 20,
  },
  /* Fixed Center Pin (Grab Style) */
  centerPinAnchor: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 90,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 15,
  },
  tooltipPill: {
    backgroundColor: '#111827',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  tooltipText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  tooltipArrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderTopWidth: 6,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#111827',
    marginBottom: 4,
  },
  pinIconContainer: {
    alignItems: 'center',
  },
  pinOuterCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#1F5C45',
    borderWidth: 3,
    borderColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 5,
  },
  pinInnerCircle: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#ffffff',
  },
  pinNeedle: {
    width: 3,
    height: 12,
    backgroundColor: '#1F5C45',
    marginTop: -2,
    borderRadius: 1.5,
  },
  pinShadowDot: {
    width: 12,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
    marginTop: 1,
  },
  /* Floating Locate Button */
  locateBtn: {
    position: 'absolute',
    right: 16,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.16,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 5,
    zIndex: 20,
  },
  /* Grab Draggable Bottom Sheet */
  bottomSheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: -4 },
    elevation: 10,
    zIndex: 30,
  },
  bottomSheetCollapsed: {
    paddingBottom: 20,
  },
  handleContainer: {
    width: '100%',
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  handleBar: {
    width: 40,
    height: 4.5,
    borderRadius: 2.5,
    backgroundColor: '#D1D5DB',
  },
  sheetContent: {
    paddingTop: 4,
  },
  addressSection: {
    marginBottom: 16,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  targetDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#1F5C45',
    marginRight: 12,
  },
  targetDotDest: {
    backgroundColor: '#111827',
  },
  addressTextContainer: {
    flex: 1,
    marginRight: 8,
  },
  addressMainTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1F1C',
    marginBottom: 2,
  },
  addressSubtitle: {
    fontSize: 12,
    color: '#6B7280',
  },
  confirmBtn: {
    backgroundColor: '#1F5C45',
    height: 48,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1F5C45',
    shadowOpacity: 0.3,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  confirmIcon: {
    marginRight: 8,
  },
  confirmBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  /* Collapsed Row View */
  collapsedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  collapsedAddressText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1F1C',
    marginLeft: 8,
    marginRight: 12,
  },
  expandPrompt: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E6F4EA',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  expandPromptText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1F5C45',
    marginRight: 2,
  },
});
